package mth.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import mth.models.Rolesmapping;
import mth.repository.RolesMappingRepository;

@RestController
@RequestMapping("/api/mapping")
@CrossOrigin(origins = "http://localhost:5173")
public class RolesmappingController {

    @Autowired
    private RolesMappingRepository repository;

    @PostMapping("/save")
    public Rolesmapping saveMapping(
            @RequestBody Rolesmapping mapping) {

        return repository.save(mapping);
    }

    @GetMapping("/role/{roleId}")
    public List<Rolesmapping> getByRole(
            @PathVariable Long roleId) {

        return repository.findByRole(roleId);
    }
}