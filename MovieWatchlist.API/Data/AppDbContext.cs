using Microsoft.EntityFrameworkCore;
using MovieWatchlist.API.Models;

namespace MovieWatchlist.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Movie> Movies { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Movie>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Director).IsRequired().HasMaxLength(150);
            entity.Property(e => e.Genre).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Notes).HasMaxLength(1000);
        });

        // Seed data
        modelBuilder.Entity<Movie>().HasData(
            new Movie { Id = 1, Title = "Inception", Director = "Christopher Nolan", Year = 2010, Genre = "Sci-Fi", IsWatched = true, Rating = 5, Notes = "Mind-bending masterpiece", CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
            new Movie { Id = 2, Title = "The Godfather", Director = "Francis Ford Coppola", Year = 1972, Genre = "Drama", IsWatched = false, CreatedAt = new DateTime(2024, 1, 2, 0, 0, 0, DateTimeKind.Utc) },
            new Movie { Id = 3, Title = "Interstellar", Director = "Christopher Nolan", Year = 2014, Genre = "Sci-Fi", IsWatched = true, Rating = 4, CreatedAt = new DateTime(2024, 1, 3, 0, 0, 0, DateTimeKind.Utc) }
        );
    }
}
