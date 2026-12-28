const proc = (globalThis as { process?: { argv: string[]; version: string } }).process
const cmd = proc?.argv[2] ?? 'help'

if (cmd === 'doctor') {
  console.log('ace-comic CLI (Phase 0 skeleton): Node', proc?.version ?? 'unknown')
} else {
  console.log(`ace-comic CLI (Phase 0 skeleton)

Commands:
  ace-comic doctor   Check runtime environment
  ace-comic init     (Phase 2) Initialize tokens, @layer guide, and agent skill
  ace-comic add      (Phase 2) Copy self-contained component source from registry
`)
}
