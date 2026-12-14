import { describe, expect, it } from 'vitest'
import { parseGitHubUrl } from './githubImport'

describe('parseGitHubUrl', () => {
  it('parses repository, branch and subfolder URLs', () => {
    expect(parseGitHubUrl('https://github.com/owner/repo')).toEqual({
      owner: 'owner',
      repo: 'repo',
    })
    expect(parseGitHubUrl('github.com/owner/repo.git')).toEqual({
      owner: 'owner',
      repo: 'repo',
    })
    expect(parseGitHubUrl('https://github.com/owner/repo/tree/main/demo')).toEqual({
      owner: 'owner',
      repo: 'repo',
      ref: 'main',
      subpath: 'demo',
    })
  })

  it('rejects non-GitHub and malformed URLs', () => {
    expect(parseGitHubUrl('https://example.com/owner/repo')).toBeNull()
    expect(parseGitHubUrl('https://github.com/owner')).toBeNull()
    expect(parseGitHubUrl('')).toBeNull()
  })
})
