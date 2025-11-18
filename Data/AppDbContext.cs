using Microsoft.EntityFrameworkCore;
using TodoTasks.Models;
namespace TodoTasks.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options): base (options){}
        public DbSet<TodoTask> TodoTasks => Set<TodoTask>();
    }
}