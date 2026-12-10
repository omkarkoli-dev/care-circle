import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

export default function AdminLayout() {
  return (
    <div>
      <nav aria-label="Admin sections" className="admin-subnav">
        <NavLink to="/admin" end>Overview</NavLink>
        <NavLink to="/admin/requests">Requests</NavLink>
        <NavLink to="/admin/volunteers">Volunteers</NavLink>
        <NavLink to="/admin/hospitals">Hospitals</NavLink>
        <NavLink to="/admin/schemes">Schemes</NavLink>
        <NavLink to="/admin/helplines">Helplines</NavLink>
        <NavLink to="/admin/articles">Wellness Articles</NavLink>
      </nav>
      <Outlet />
    </div>
  );
}
