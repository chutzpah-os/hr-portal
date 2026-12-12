// Generic read/replace of a top-level `export const NAME: T[] = [...]` array
// literal inside a .ts data file (solutions.ts, challenges.ts, writing.ts),
// via the real TypeScript AST rather than regex — so everything else in the
// file (interfaces, helper functions, other consts) is left byte-for-byte
// untouched. Node runtime only.
//
// Only plain data literals are supported: strings (any quote style),
// numbers, booleans, null, arrays and object literals. No comments or `${}`
// template interpolation are expected inside these arrays (verified against
// the current data files) — evaluate() throws on anything else so a future
// hand-edit that breaks this assumption fails loudly instead of silently
// losing data.

import fs from 'fs'
import path from 'path'
import ts from 'typescript'

function findExportedArray(sf: ts.SourceFile, exportName: string): ts.ArrayLiteralExpression {
  let found: ts.ArrayLiteralExpression | null = null
  sf.forEachChild((node) => {
    if (found) return
    if (!ts.isVariableStatement(node)) return
    for (const decl of node.declarationList.declarations) {
      if (
        ts.isIdentifier(decl.name) &&
        decl.name.text === exportName &&
        decl.initializer &&
        ts.isArrayLiteralExpression(decl.initializer)
      ) {
        found = decl.initializer
      }
    }
  })
  if (!found) throw new Error(`Export "${exportName}" not found (or not an array literal)`)
  return found
}

function propName(name: ts.PropertyName): string {
  if (ts.isIdentifier(name)) return name.text
  if (ts.isStringLiteral(name)) return name.text
  if (ts.isNumericLiteral(name)) return name.text
  throw new Error(`Unsupported property name kind: ${ts.SyntaxKind[name.kind]}`)
}

function evaluate(node: ts.Node): unknown {
  if (ts.isArrayLiteralExpression(node)) return node.elements.map(evaluate)
  if (ts.isObjectLiteralExpression(node)) {
    const obj: Record<string, unknown> = {}
    for (const prop of node.properties) {
      if (!ts.isPropertyAssignment(prop)) {
        throw new Error(`Unsupported property kind in data literal: ${ts.SyntaxKind[prop.kind]}`)
      }
      obj[propName(prop.name)] = evaluate(prop.initializer)
    }
    return obj
  }
  if (ts.isStringLiteralLike(node)) return node.text
  if (ts.isNumericLiteral(node)) return Number(node.text)
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false
  if (node.kind === ts.SyntaxKind.NullKeyword) return null
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken && ts.isNumericLiteral(node.operand)) {
    return -Number(node.operand.text)
  }
  if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node)) return evaluate(node.expression)
  throw new Error(`Unsupported node kind in data literal: ${ts.SyntaxKind[node.kind]}`)
}

export function readExportedArray<T = unknown>(source: string, exportName: string): T[] {
  const sf = ts.createSourceFile('data.ts', source, ts.ScriptTarget.Latest, true)
  return evaluate(findExportedArray(sf, exportName)) as T[]
}

const IDENT_RE = /^[A-Za-z_$][A-Za-z0-9_$]*$/

function serializeKey(key: string): string {
  return IDENT_RE.test(key) ? key : JSON.stringify(key)
}

function serializeValue(value: unknown, indent: number): string {
  if (value === null) return 'null'
  if (typeof value === 'string') return JSON.stringify(value)
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  const pad = '  '.repeat(indent)
  const padIn = '  '.repeat(indent + 1)
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]'
    const items = value.map((v) => `${padIn}${serializeValue(v, indent + 1)}`)
    return `[\n${items.join(',\n')}\n${pad}]`
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).filter(([, v]) => v !== undefined)
    if (entries.length === 0) return '{}'
    const lines = entries.map(([k, v]) => `${padIn}${serializeKey(k)}: ${serializeValue(v, indent + 1)}`)
    return `{\n${lines.join(',\n')}\n${pad}}`
  }
  throw new Error(`Cannot serialize value of type ${typeof value}`)
}

// Fast local-fs read for Server Components (dev + the Vercel build both
// have the real checked-out file on disk) — avoids a GitHub API round trip
// just to list items. `relativePath` is relative to the frontend/ root
// (process.cwd()), e.g. 'src/data/writing.ts'.
export function readLocalExportedArray<T = unknown>(relativePath: string, exportName: string): T[] {
  const fullPath = path.join(process.cwd(), relativePath)
  return readExportedArray<T>(fs.readFileSync(fullPath, 'utf8'), exportName)
}

// Replaces only the array-literal span of `export const NAME = [...]`,
// leaving the rest of the file (imports, interfaces, other consts) intact.
export function replaceExportedArray(source: string, exportName: string, newValue: unknown[]): string {
  const sf = ts.createSourceFile('data.ts', source, ts.ScriptTarget.Latest, true)
  const target = findExportedArray(sf, exportName)
  const start = target.getStart(sf)
  const end = target.getEnd()
  return source.slice(0, start) + serializeValue(newValue, 0) + source.slice(end)
}
