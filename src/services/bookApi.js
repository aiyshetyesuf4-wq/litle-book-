export async function searchOpenLibrary(query) {
  const url = new URL('https://openlibrary.org/search.json');
  url.searchParams.set('q', query);
  url.searchParams.set('limit', '8');
  const response = await fetch(url);
  if (!response.ok) throw new Error('Book discovery is temporarily unavailable. Please try again.');
  const data = await response.json();
  return (data.docs || []).map((book) => ({
    id: `open-${book.key}`,
    title: book.title || 'Untitled',
    author: book.author_name?.[0] || 'Unknown author',
    cover: book.cover_i ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg` : '',
    year: book.first_publish_year,
  }));
}
