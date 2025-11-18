using TodoTasks.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Mvc;
using TodoTasks.Models;

namespace TodoTasks.Controllers
{   
[ApiController]
[Route("api/[controller]")]  // → becomes /api/todotasks
public class TodoTasksController : ControllerBase
{
    private readonly AppDbContext _dbContext;

    public TodoTasksController(AppDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    // GET: api/todotasks
    [HttpGet]
    public async Task<ActionResult<List<TodoTask>>> GetAllTasks()
    {
        var tasks = await _dbContext.TodoTasks
            .OrderBy(t => t.Id)
            .ToListAsync();

        return Ok(tasks);
    }

    // GET: api/todotasks/5
    [HttpGet("{id}")]
    public async Task<ActionResult<TodoTask>> GetTaskById(int id)  // ← fixed return type
    {
        var task = await _dbContext.TodoTasks.FindAsync(id);

        if (task == null)
            return NotFound();

        return Ok(task);
    }

    // POST: api/todotasks
    [HttpPost]
    public async Task<ActionResult<TodoTask>> AddTask([FromBody] TodoTask todoTask)  // ← added [FromBody]
    {
        _dbContext.TodoTasks.Add(todoTask);
        await _dbContext.SaveChangesAsync();

        return CreatedAtAction(nameof(GetTaskById), new { id = todoTask.Id }, todoTask);
    }

    // PUT: api/todotasks/id
    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateTask(int id, [FromBody] TodoTask todoTask)  // ← better return type
    {
        if (id != todoTask.Id)
            return BadRequest();

        _dbContext.Entry(todoTask).State = EntityState.Modified;

        try
        {
            await _dbContext.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            if (!_dbContext.TodoTasks.Any(e => e.Id == id))
                return NotFound();
            throw;
        }

        return NoContent();
    }

    // DELETE: api/todotasks/id
    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteTask(int id)
        {
            var task = await _dbContext.TodoTasks.FindAsync(id);
            if (task == null) return NotFound();
            _dbContext.TodoTasks.Remove(task);
            await _dbContext.SaveChangesAsync();
            return NoContent();
        }
}
}
