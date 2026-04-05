namespace MovieWatchlist.API.Models;

public class Movie
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Director { get; set; } = string.Empty;
    public int Year { get; set; }
    public string Genre { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public bool IsWatched { get; set; } = false;
    public int? Rating { get; set; } 
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
