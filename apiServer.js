
 // ============================================
 // TMDB HOMEPAGE LIST API
 // ============================================

app.get('/api/tmdb/list', async (req, res) => {
  const category = String(
    req.query.category || 'trending'
  );

  const page = Math.max(
    1,
    Math.min(500, Number(req.query.page) || 1)
  );

  const endpoints = {
    trending: 'trending/all/week',
    'popular-movies': 'movie/popular',
    'popular-tv': 'tv/popular',
    'top-rated-movies': 'movie/top_rated',
    'top-rated-tv': 'tv/top_rated'
  };

  const tmdbPath = endpoints[category];

  if (!tmdbPath) {
    return res.status(400).json({
      success: false,
      error: 'INVALID_CATEGORY'
    });
  }

  try {
    const data = await fetchTmdb(
      tmdbPath,
      {
        page,
        include_adult: false
      }
    );

    const results = (data.results || []).map(item => ({
      ...item,
      media_type: item.media_type || (
        category.endsWith('-movies')
          ? 'movie'
          : category.endsWith('-tv')
            ? 'tv'
            : undefined
      )
    }));

    res.json({
      success: true,
      page: data.page || page,
      totalPages: data.total_pages || 1,
      results
    });

  } catch (error) {
    console.error(
      '[TMDB List Error]',
      error.message
    );

    res.status(502).json({
      success: false,
      error: 'TMDB_LIST_FAILED',
      message: error.message
    });
  }
});
