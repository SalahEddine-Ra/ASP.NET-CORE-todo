using TodoTasks.Data;
using Microsoft.EntityFrameworkCore;


var builder = WebApplication.CreateBuilder(args);

// Add services
builder.Services.AddControllers();
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite("Data Source=tasks.db"));


builder.Services.AddOpenApiDocument(); 


var app = builder.Build();

// Swagger UI (only in development)
if (app.Environment.IsDevelopment())
{
    app.UseOpenApi();                    
    app.UseSwaggerUi();              
}

app.MapControllers();

app.Run();