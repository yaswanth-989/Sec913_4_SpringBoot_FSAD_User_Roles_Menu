import React, { useEffect, useMemo, useState } from 'react';
import './Home.css';
import { apibaseurl, callApi, imgurl } from '../lib';
import ProgressBar from './ProgressBar';

const fallbackMenus = [
    { mid: 1, icon: "dashboard.png", menu: "Dashboard" },
    { mid: 2, icon: "mytask.png", menu: "My Task" },
    { mid: 3, icon: "taskmanager.png", menu: "Task Manager" },
    { mid: 4, icon: "usermanager.png", menu: "User Manager" },
    { mid: 5, icon: "myprofile.png", menu: "My Profile" },
    { mid: 6, icon: "report.png", menu: "Report" }
];

const Home = () => {
    const isElanAdmin = localStorage.getItem("username") === "elan77@gmail.com";
    const [fullname, setFullname] = useState("");
    const [isProgress, setIsProgress] = useState("");
    const [menuList, setMenuList] = useState([]);
    const [users, setUsers] = useState([]);
    const [usersLoading, setUsersLoading] = useState(false);
    const [usersError, setUsersError] = useState("");
    const [selectedMenu, setSelectedMenu] = useState(isElanAdmin ? "Users" : "Dashboard");
    const [roleName, setRoleName] = useState("");
    const [menuName, setMenuName] = useState("");
    const [selectedRole, setSelectedRole] = useState("");
    const [selectedMenuIds, setSelectedMenuIds] = useState([]);
    const [roles, setRoles] = useState([
        { role: 1, rolename: "User" },
        { role: 2, rolename: "Manager" },
        { role: 3, rolename: "Admin" }
    ]);
    const [allMenus, setAllMenus] = useState(fallbackMenus);

    const visibleMenus = useMemo(() => {
        const list = fallbackMenus;
        if (!isElanAdmin)
            return list;

        return [
            ...list,
            { mid: "roles", icon: "usermanager.png", menu: "Roles" },
            { mid: "users", icon: "usermanager.png", menu: "Users" }
        ];
    }, [isElanAdmin]);

    function loadUinfo(res){
        setIsProgress(false);
        if(res.code != 200)
            return;
        setFullname(res.fullname);
        setMenuList(res.menulist || []);
    }

    async function requestApi(path, options = {}){
        const res = await fetch(apibaseurl + path, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                "Token": localStorage.getItem("token") || "",
                ...(options.headers || {})
            }
        });

        if(!res.ok)
            throw new Error("Request failed");

        const data = await res.json();
        if(data.code && data.code !== 200)
            throw new Error(data.message || "Request failed");

        return data;
    }

    async function loadUsers(){
        setUsersLoading(true);
        setUsersError("");
        try{
            const data = await requestApi("/authservice/users", { method: "GET" });
            const results = Array.isArray(data.data)
                ? data.data
                : Array.isArray(data.users)
                    ? data.users
                    : Array.isArray(data)
                        ? data
                        : [];
            setUsers(results);
        }catch(error){
            setUsers([]);
            setUsersError(error.message || "Unable to load users.");
        }finally{
            setUsersLoading(false);
        }
    }

    async function loadRoleManagerData(jwtToken){
        try{
            const headers = { "Token": jwtToken };
            const [rolesResponse, menusResponse] = await Promise.all([
                fetch(apibaseurl + "/authservice/roles", { headers }),
                fetch(apibaseurl + "/authservice/menus", { headers })
            ]);

            if(rolesResponse.ok){
                const data = await rolesResponse.json();
                setRoles(data.data || data.roles || data);
            }

            if(menusResponse.ok){
                const data = await menusResponse.json();
                const menus = data.data || data.menus || data;
                setAllMenus(menus.some((m) => m.menu === "Role Manager") ? menus : [...menus, fallbackMenus[5]]);
            }
        }catch{
            setAllMenus(fallbackMenus);
        }
    }

    async function addRole(){
        const name = roleName.trim();
        if(!name)
            return;

        const nextRole = roles.length ? Math.max(...roles.map((r) => Number(r.role))) + 1 : 1;
        const roleData = { role: nextRole, rolename: name };
        setRoles((prev) => [...prev, roleData]);
        setRoleName("");

        try{
            await requestApi("/authservice/roles", {
                method: "POST",
                body: JSON.stringify(roleData)
            });
        }catch{
            // Keep the UI responsive even when the backend endpoint is not added yet.
        }
    }

    async function addMenu(){
        const name = menuName.trim();
        if(!name)
            return;

        const nextMenu = allMenus.length ? Math.max(...allMenus.map((m) => Number(m.mid) || 0)) + 1 : 1;
        const menuData = { mid: nextMenu, icon: "dashboard.png", menu: name };
        setAllMenus((prev) => [...prev, menuData]);
        setMenuName("");

        try{
            await requestApi("/authservice/menus", {
                method: "POST",
                body: JSON.stringify(menuData)
            });
        }catch{
            // Local preview fallback for projects that only seeded pgAdmin manually.
        }
    }

    async function saveRoleMapping(){
        if(!selectedRole || selectedMenuIds.length === 0)
            return;

        const mappingData = {
            role: Number(selectedRole),
            mids: selectedMenuIds.map((mid) => Number(mid))
        };

        try{
            await requestApi("/authservice/rolesmapping", {
                method: "POST",
                body: JSON.stringify(mappingData)
            });
            alert("Menu mapping saved.");
        }catch{
            alert("Role mapping selected. Add the Spring Boot endpoint to save it in PostgreSQL.");
        }
    }

    function toggleMenu(mid){
        setSelectedMenuIds((prev) => (
            prev.includes(mid) ? prev.filter((id) => id !== mid) : [...prev, mid]
        ));
    }

    function logout(){
        localStorage.clear();
        window.location.replace("/");
    }

    useEffect(()=>{
        const token = localStorage.getItem("token");
        if(!token)
            logout();
        else{
            callApi("GET", apibaseurl + "/authservice/uinfo", null, null, loadUinfo, token);
            setTimeout(() => loadRoleManagerData(token), 0);
        }
    }, []);

    const pageTitle = selectedMenu === "Roles" ? "Roles" : selectedMenu === "Users" ? "Users" : selectedMenu;

    useEffect(() => {
        if(selectedMenu === "Users"){
            loadUsers();
        }
    }, [selectedMenu]);

    function renderContent(){
        if(selectedMenu === "Users")
            return (
                <div className='users-workspace'>
                    <div className='users-header'>
                        <label>All Registered Users</label>
                        <button className='refresh-button' onClick={() => loadUsers()} disabled={usersLoading}>
                            {usersLoading ? "Refreshing..." : "Refresh"}
                        </button>
                    </div>
                    {usersLoading ? (
                        <div className='loading'>Loading users...</div>
                    ) : usersError ? (
                        <div className='error'>{usersError}</div>
                    ) : users.length === 0 ? (
                        <div className='empty'>No users found.</div>
                    ) : (
                        <table className='users-table'>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Role</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user, index) => {
                                    const status = user.status || (user.active === false ? "Inactive" : user.active === true ? "Active" : "-");
                                    const roleText = user.role || user.rolename || user.role_name || "-";
                                    return (
                                        <tr key={user.id || index}>
                                            <td>{user.fullname || user.name || user.username || "-"}</td>
                                            <td>{user.email || user.username || "-"}</td>
                                            <td>{user.phone || "-"}</td>
                                            <td>{roleText}</td>
                                            <td>{status}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            );

        if(selectedMenu === "Roles")
            return (
                <div className='roles-page'>
                    <div className='roles-hero'>
                        <div className='roles-hero-title'>
                            <span className='roles-tag'>ACCESS CONTROL</span>
                            <h2>Roles</h2>
                        </div>
                        <div className='roles-stats'>
                            <div className='stat-card'>
                                <div className='stat-value'>{roles.length}</div>
                                <div className='stat-label'>Roles</div>
                            </div>
                            <div className='stat-card'>
                                <div className='stat-value'>{allMenus.length}</div>
                                <div className='stat-label'>Menus</div>
                            </div>
                        </div>
                    </div>

                    <div className='roles-grid'>
                        <section className='role-panel card-panel'>
                            <div className='panel-title'>
                                <div className='panel-icon'>R</div>
                                <div>
                                    <div className='panel-label'>Create Role</div>
                                </div>
                            </div>
                            <input placeholder='Role name' value={roleName} onChange={(e) => setRoleName(e.target.value)} />
                            <button onClick={() => addRole()}>Add Role</button>
                        </section>

                        <section className='role-panel card-panel'>
                            <div className='panel-title'>
                                <div className='panel-icon panel-icon-menu'>M</div>
                                <div>
                                    <div className='panel-label'>Create Menu</div>
                                </div>
                            </div>
                            <input placeholder='Menu name' value={menuName} onChange={(e) => setMenuName(e.target.value)} />
                            <button onClick={() => addMenu()}>Add Menu</button>
                        </section>
                    </div>

                    <section className='role-panel mapping-panel'>
                        <div className='mapping-header'>
                            <div>
                                <span className='roles-tag roles-tag-secondary'>PERMISSIONS</span>
                                <h3>Map Menus With Roles</h3>
                            </div>
                            <button className='mapping-add' onClick={() => saveRoleMapping()}>Add</button>
                        </div>

                        <div className='mapping-control'>
                            <select value={selectedRole} onChange={(e) => setSelectedRole(e.target.value)}>
                                <option value="">Select Role</option>
                                {roles.map((role) => (
                                    <option key={role.role} value={role.role}>{role.rolename}</option>
                                ))}
                            </select>
                        </div>

                        <div className='mapping-list'>
                            {allMenus.map((menu) => (
                                <label className='mapping-item' key={menu.mid}>
                                    <input
                                        type='checkbox'
                                        checked={selectedMenuIds.includes(menu.mid)}
                                        onChange={() => toggleMenu(menu.mid)}
                                    />
                                    <div className='mapping-item-content'>
                                        <div className='mapping-item-icon'>{menu.menu.charAt(0)}</div>
                                        <span>{menu.menu}</span>
                                    </div>
                                </label>
                            ))}
                        </div>
                    </section>
                </div>
            );

        return <div className='content-placeholder'>{selectedMenu}</div>;
    }

    return (
        <div className='home'>
            <div className='home-header'>
                <img src="/logo.png" alt='' />
                <div className='info'>
                    {fullname}
                    <img src="/shutdown.png" alt='' onClick={()=>logout()} />
                </div>
            </div>
            <div className='home-workspace'>
                <div className='home-menus'>
                    <ul>
                        {visibleMenus.map((m)=>(
                            <li className={selectedMenu === m.menu ? "active" : ""} key={m.mid} onClick={() => setSelectedMenu(m.menu)}>
                                <img src={imgurl + m.icon} alt='' />{m.menu}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className='home-content'>
                    <div className='content-title'>{pageTitle}</div>
                    {renderContent()}
                </div>
            </div>
            <div className='home-footer'>Copyright @ 2026. All rights reserved.</div>

            <ProgressBar isProgress={isProgress}/>
        </div>
    );
}

export default Home;