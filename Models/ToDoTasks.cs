using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace TodoTasks.Models
{
    public class TodoTask 
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int Id {get;set;}

        [Required(ErrorMessage ="This field is required!")]
        [StringLength(20)]
        public required string Title {get;set;}

        [Required(ErrorMessage ="This field is required!")]
        [StringLength(200)]
        public required string Description {get;set;}
        public bool IsDone {get;set;} = false;
    }
}