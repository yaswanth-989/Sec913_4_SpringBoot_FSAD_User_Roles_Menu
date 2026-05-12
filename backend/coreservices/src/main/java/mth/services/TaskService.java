package mth.services;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import mth.models.Task;
import mth.repository.TaskRepository;

@Service
public class TaskService {

    @Autowired
    TaskRepository taskRepository;

    // ADD TASK
    public Object addTask(Task task) {

        try {

            taskRepository.save(task);

            return Map.of(
                "code", 200,
                "message", "Task added successfully"
            );

        } catch(Exception e) {

            return Map.of(
                "code", 500,
                "message", e.getMessage()
            );
        }
    }

    // GET ALL TASKS
    public Object getAllTasks() {

        try {

            List<Task> tasks =
                    taskRepository.findAll();

            return Map.of(
                "code", 200,
                "data", tasks
            );

        } catch(Exception e) {

            return Map.of(
                "code", 500,
                "message", e.getMessage()
            );
        }
    }

    // UPDATE TASK
    public Object updateTask(Long id, Task taskData) {

        try {

            Task task =
                taskRepository.findById(id).orElse(null);

            if(task == null) {

                return Map.of(
                    "code", 404,
                    "message", "Task not found"
                );
            }

            task.setTitle(taskData.getTitle());

            task.setDescription(
                    taskData.getDescription());

            task.setStatus(taskData.getStatus());

            taskRepository.save(task);

            return Map.of(
                "code", 200,
                "message", "Task updated successfully"
            );

        } catch(Exception e) {

            return Map.of(
                "code", 500,
                "message", e.getMessage()
            );
        }
    }

    // DELETE TASK
    public Object deleteTask(Long id) {

        try {

            taskRepository.deleteById(id);

            return Map.of(
                "code", 200,
                "message", "Task deleted successfully"
            );

        } catch(Exception e) {

            return Map.of(
                "code", 500,
                "message", e.getMessage()
            );
        }
    }
}