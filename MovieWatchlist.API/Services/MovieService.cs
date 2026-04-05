using Microsoft.EntityFrameworkCore;
using MovieWatchlist.API.Data;
using MovieWatchlist.API.DTOs;
using MovieWatchlist.API.Models;

namespace MovieWatchlist.API.Services;

public class MovieService : IMovieService
{
    private readonly AppDbContext _context;

    public MovieService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<IEnumerable<MovieDto>> GetAllAsync()
    {
        return await _context.Movies
            .OrderByDescending(m => m.CreatedAt)
            .Select(m => MapToDto(m))
            .ToListAsync();
    }

    public async Task<MovieDto?> GetByIdAsync(int id)
    {
        var movie = await _context.Movies.FindAsync(id);
        return movie is null ? null : MapToDto(movie);
    }

    public async Task<MovieDto> CreateAsync(CreateMovieDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Title))
            throw new ArgumentException("Title is required.");

        if (string.IsNullOrWhiteSpace(dto.Director))
            throw new ArgumentException("Director is required.");

        if (dto.Year < 1888 || dto.Year > DateTime.UtcNow.Year + 5)
            throw new ArgumentException($"Year must be between 1888 and {DateTime.UtcNow.Year + 5}.");

        var movie = new Movie
        {
            Title = dto.Title.Trim(),
            Director = dto.Director.Trim(),
            Year = dto.Year,
            Genre = dto.Genre.Trim(),
            Notes = dto.Notes?.Trim(),
            IsWatched = false,
            CreatedAt = DateTime.UtcNow
        };

        _context.Movies.Add(movie);
        await _context.SaveChangesAsync();
        return MapToDto(movie);
    }

    public async Task<MovieDto?> UpdateAsync(int id, UpdateMovieDto dto)
    {
        var movie = await _context.Movies.FindAsync(id);
        if (movie is null) return null;

        if (string.IsNullOrWhiteSpace(dto.Title))
            throw new ArgumentException("Title is required.");

        if (dto.Rating.HasValue && (dto.Rating < 1 || dto.Rating > 5))
            throw new ArgumentException("Rating must be between 1 and 5.");

        if (dto.IsWatched && dto.Rating is null)
            throw new ArgumentException("A rating is required when marking a movie as watched.");

        movie.Title = dto.Title.Trim();
        movie.Director = dto.Director.Trim();
        movie.Year = dto.Year;
        movie.Genre = dto.Genre.Trim();
        movie.Notes = dto.Notes?.Trim();
        movie.IsWatched = dto.IsWatched;
        movie.Rating = dto.IsWatched ? dto.Rating : null;

        await _context.SaveChangesAsync();
        return MapToDto(movie);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var movie = await _context.Movies.FindAsync(id);
        if (movie is null) return false;

        _context.Movies.Remove(movie);
        await _context.SaveChangesAsync();
        return true;
    }

    private static MovieDto MapToDto(Movie m) => new()
    {
        Id = m.Id,
        Title = m.Title,
        Director = m.Director,
        Year = m.Year,
        Genre = m.Genre,
        Notes = m.Notes,
        IsWatched = m.IsWatched,
        Rating = m.Rating,
        CreatedAt = m.CreatedAt
    };
}
