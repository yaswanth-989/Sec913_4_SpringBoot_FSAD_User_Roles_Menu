package mth.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import mth.models.RolesMappingId;
import mth.models.Rolesmapping;

public interface RolesMappingRepository
        extends JpaRepository<Rolesmapping, RolesMappingId> {

    @Query("select r from Rolesmapping r where r.role = :roleId")
    public List<Rolesmapping> findByRole(
            @Param("roleId") Long roleId);
}