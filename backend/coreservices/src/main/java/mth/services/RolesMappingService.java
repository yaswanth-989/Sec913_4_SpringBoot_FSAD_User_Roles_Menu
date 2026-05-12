package mth.services;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import mth.models.Rolesmapping;
import mth.repository.RolesMappingRepository;

@Service
public class RolesMappingService {

    @Autowired
    RolesMappingRepository rolesMappingRepository;

    public Object addRoleMenuMapping(
            Map<String, Object> mappingData) {

        try {

            Long roleId = Long.valueOf(
                    mappingData.get("role").toString());

            @SuppressWarnings("unchecked")
            List<Integer> menuIds =
                    (List<Integer>) mappingData.get("mids");

            // Delete old mappings
            List<Rolesmapping> existingMappings =
                    rolesMappingRepository.findByRole(roleId);

            if (!existingMappings.isEmpty()) {

                rolesMappingRepository
                        .deleteAll(existingMappings);
            }

            // Save new mappings
            for (Integer menuId : menuIds) {

                Rolesmapping mapping =
                        new Rolesmapping();

                mapping.setRole(roleId);

                mapping.setMid(
                        Long.valueOf(menuId));

                rolesMappingRepository.save(mapping);
            }

            return Map.of(
                    "code", 200,
                    "message",
                    "Role-Menu mapping added successfully"
            );

        } catch (Exception e) {

            e.printStackTrace();

            return Map.of(
                    "code", 500,
                    "message",
                    "Error adding role-menu mapping: "
                            + e.getMessage()
            );
        }
    }

    public Object getRoleMenuMapping(Long roleId) {

        try {

            List<Rolesmapping> mappings =
                    rolesMappingRepository.findByRole(roleId);

            return Map.of(
                    "code", 200,
                    "message",
                    "Role-Menu mapping fetched successfully",
                    "data", mappings
            );

        } catch (Exception e) {

            return Map.of(
                    "code", 500,
                    "message",
                    "Error fetching role-menu mapping: "
                            + e.getMessage()
            );
        }
    }
}