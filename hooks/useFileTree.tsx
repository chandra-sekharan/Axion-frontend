import { useMemo } from 'react'
import { useAppStore } from '../store/useGenerateStore'
import { buildTree } from '../lib/buildTree'

export function useFileTree() {
   const files = useAppStore(state => state.files)
  
  const tree = useMemo(() => {
    const fileArray = Object.entries(files).map(([path, content]) => ({
      path,
      content
    }))

    return buildTree(fileArray)
  }, [files])

  return tree
}