#!/usr/bin/env node
// @ts-check

import module from 'node:module'

try {
  module.enableCompileCache?.()
  setTimeout(() => {
    try {
      module.flushCompileCache?.()
    } catch {}
  }, 10 * 1000).unref()
} catch {}

import('../dist/node/cli.js')
