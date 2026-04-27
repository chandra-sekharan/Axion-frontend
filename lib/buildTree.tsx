type FileInput = {
  path: string
  content?: string
}

type FileNode = {
  name: string
  type: 'file' | 'folder'
  path: string
  children?: FileNode[]
  content?: string
}

export function buildTree(files: FileInput[]): FileNode[] {
  const root: FileNode[] = []

  for (const file of files) {
    const parts = file.path.split('/')
    let currentLevel = root

    parts.forEach((part, index) => {
      const isFile = index === parts.length - 1

      let node = currentLevel.find(n => n.name === part)

      if (!node) {
        node = {
          name: part,
          type: isFile ? 'file' : 'folder',
          path: parts.slice(0, index + 1).join('/'),
          children: isFile ? undefined : []
        }

        currentLevel.push(node)
      }

      if (isFile) {
        node.content = file.content
      }

      if (!isFile) {
        currentLevel = node.children!
      }
    })
  }

  return root
}