import {promises as fs} from "node:fs"
import path from "node:path"

const projectRoot = process.cwd()
const distDir = path.join(projectRoot, "dist")

async function exists(p) {
  try {
    await fs.access(p)
    return true
  } catch {
    return false
  }
}

async function rmDirSafe(p) {
  if (!(await exists(p))) return
  await fs.rm(p, {recursive: true, force: true})
}

async function ensureDir(p) {
  await fs.mkdir(p, {recursive: true})
}

async function copyFile(src, dest) {
  await ensureDir(path.dirname(dest))
  await fs.copyFile(src, dest)
}

async function copyDir(srcDir, destDir, {excludeDirNames = []} = {}) {
  await ensureDir(destDir)
  const entries = await fs.readdir(srcDir, {withFileTypes: true})
  for (const entry of entries) {
    if (entry.isDirectory() && excludeDirNames.includes(entry.name)) {
      continue
    }
    const src = path.join(srcDir, entry.name)
    const dest = path.join(destDir, entry.name)
    if (entry.isDirectory()) {
      await copyDir(src, dest, {excludeDirNames})
    } else if (entry.isFile()) {
      await copyFile(src, dest)
    }
  }
}

async function main() {
  await rmDirSafe(distDir)
  await ensureDir(distDir)

  await copyFile(path.join(projectRoot, "index.html"), path.join(distDir, "index.html"))
  await copyDir(path.join(projectRoot, "assets"), path.join(distDir, "assets"), {
    excludeDirNames: ["php"]
  })

  console.log(`Built GitHub Pages bundle into: ${distDir}`)
}

main().catch((err) => {
  console.error(err)
  process.exitCode = 1
})

