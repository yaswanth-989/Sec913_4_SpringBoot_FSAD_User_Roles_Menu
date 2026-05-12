package mth.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import mth.models.Task;
import mth.services.TaskService;

@RestController
@RequestMapping("/taskservice")
@CrossOrigin(origins = "*")
public class TaskController {

    @Autowired
    TaskService taskService;

    // ADD TASK
    @PostMapping("/tasks")
    public Object addTask(
            @RequestBody Task task) {

        return taskService.addTask(task);
    }

    // GET ALL TASKS
    @GetMapping("/tasks")
    public Object getAllTasks() {

        return taskService.getAllTasks();
    }

    // UPDATE TASK
    @PutMapping("/tasks/{id}")
    public Object updateTask(
            @PathVariable Long id,
            @RequestBody Task task) {

        return taskService.updateTask(id, task);
    }

    // DELETE TASK
    @DeleteMapping("/tasks/{id}")
    public Object deleteTask(
            @PathVariable Long id) {

        return taskService.deleteTask(id);
    }
}