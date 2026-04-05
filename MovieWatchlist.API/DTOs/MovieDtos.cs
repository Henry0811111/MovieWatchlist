namespace MovieWatchlist.API.DTOs;

public class MovieDto
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Director { get; set; } = string.Empty;
    public int Year { get; set; }
    public string Genre { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public bool IsWatched { get; set; }
    public int? Rating { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateMovieDto
{
    public string Title { get; set; } = string.Empty;
    public string Director { get; set; } = string.Empty;
    public int Year { get; set; }
    public string Genre { get; set; } = string.Empty;
    public string? Notes { get; set; }
}

public class UpdateMovieDto
{
    public string Title { get; set; } = string.Empty;
    public string Director { get; set; } = string.Empty;
    public int Year { get; set; }
    public string Genre { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public bool IsWatched { get; set; }
    public int? Rating { get; set; }
}
