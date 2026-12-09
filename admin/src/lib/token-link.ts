/**
 * A link to GitHub's "new fine-grained token" page with the form filled in:
 * a name, a description, a year of validity and Contents: Read and write.
 * GitHub cannot pre-select a repository, so that one choice is left.
 */

export function tokenLink(repo?: { owner: string; name: string } | null) {
  const params = new URLSearchParams({
    name: 'Lichtval admin',
    description: repo
      ? `Lets the Lichtval admin save photos and texts in ${repo.owner}/${repo.name}. Repository access: only that repository.`
      : 'Lets the Lichtval admin save photos and texts in your site repository. Repository access: only that repository.',
    ...(repo ? { target_name: repo.owner } : {}),
    expires_in: '366',
    contents: 'write',
  });
  return `https://github.com/settings/personal-access-tokens/new?${params}`;
}
