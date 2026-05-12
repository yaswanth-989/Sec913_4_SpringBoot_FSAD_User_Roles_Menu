package mth.models;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;

@Entity
@Table(name = "rolesmapping")
@IdClass(RolesMappingId.class)
public class Rolesmapping {

    @Id
    private Long role;

    @Id
    private Long mid;

    public Rolesmapping() {
    }

    public Rolesmapping(Long role, Long mid) {
        this.role = role;
        this.mid = mid;
    }

    public Long getRole() {
        return role;
    }

    public void setRole(Long role) {
        this.role = role;
    }

    public Long getMid() {
        return mid;
    }

    public void setMid(Long mid) {
        this.mid = mid;
    }
}