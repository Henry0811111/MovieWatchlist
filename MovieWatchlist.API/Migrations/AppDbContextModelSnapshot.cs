using System;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using MovieWatchlist.API.Data;

#nullable disable

namespace MovieWatchlist.API.Migrations
{
    [DbContext(typeof(AppDbContext))]
    partial class AppDbContextModelSnapshot : ModelSnapshot
    {
        protected override void BuildModel(ModelBuilder modelBuilder)
        {

            modelBuilder.HasAnnotation("ProductVersion", "8.0.0");

            modelBuilder.Entity("MovieWatchlist.API.Models.Movie", b =>
            {
                b.Property<int>("Id")
                    .ValueGeneratedOnAdd()
                    .HasColumnType("INTEGER");

                b.Property<DateTime>("CreatedAt")
                    .HasColumnType("TEXT");

                b.Property<string>("Director")
                    .IsRequired()
                    .HasMaxLength(150)
                    .HasColumnType("TEXT");

                b.Property<string>("Genre")
                    .IsRequired()
                    .HasMaxLength(100)
                    .HasColumnType("TEXT");

                b.Property<bool>("IsWatched")
                    .HasColumnType("INTEGER");

                b.Property<string>("Notes")
                    .HasMaxLength(1000)
                    .HasColumnType("TEXT");

                b.Property<int?>("Rating")
                    .HasColumnType("INTEGER");

                b.Property<string>("Title")
                    .IsRequired()
                    .HasMaxLength(200)
                    .HasColumnType("TEXT");

                b.Property<int>("Year")
                    .HasColumnType("INTEGER");

                b.HasKey("Id");

                b.ToTable("Movies");

                b.HasData(
                    new { Id = 1, Title = "Inception", Director = "Christopher Nolan", Year = 2010, Genre = "Sci-Fi", Notes = "Mind-bending masterpiece", IsWatched = true, Rating = (int?)5, CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    new { Id = 2, Title = "The Godfather", Director = "Francis Ford Coppola", Year = 1972, Genre = "Drama", IsWatched = false, CreatedAt = new DateTime(2024, 1, 2, 0, 0, 0, 0, DateTimeKind.Utc) },
                    new { Id = 3, Title = "Interstellar", Director = "Christopher Nolan", Year = 2014, Genre = "Sci-Fi", IsWatched = true, Rating = (int?)4, CreatedAt = new DateTime(2024, 1, 3, 0, 0, 0, 0, DateTimeKind.Utc) });
            });
#pragma warning restore 612, 618
        }
    }
}
