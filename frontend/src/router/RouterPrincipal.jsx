// src/router/RouterPrincipal.jsx
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { PublicLayout } from '../router/PublicLayout'
import { AdminLayout } from '../router/AdminLayout'
import { RutaProtegida } from '../components/RutaProtegida'
import { PantallaPublica } from '../pages/PantallaPublica'
import { Login } from '../pages/Login'
import {  Usuarios } from '../pages/Admin/Usuarios'
import { Productos } from '../pages/Admin/Productos'
import { SubirImagenes } from '../pages/Admin/SubirImagenes'
import {  ContactosAdmin } from '../pages/Admin/ContactosAdmin'
import {  Categorias } from '../pages/Admin/Categorias'
import {   Pedidosint } from '../pages/Admin/Pedidosint'
import {   ListarpedidosCab} from '../pages/Admin/ListarpedidosCab'
import {    Reportes} from '../pages/Admin/Reportes'
import { DetalleProducto } from '../pages/Publico/DetalleProducto'


export const RouterPrincipal = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <PantallaPublica /> },
      { path: 'producto/:id', element: <DetalleProducto /> }, // <-- agrega esta línea
  //{ path: 'contacto', element: <Contacto /> }, // opcional
     // { path: 'inicio', element: <HomePage /> }, // opcional

    ]
  },

  // ✅ LOGIN SIN SIDEBAR
  {
    path: '/admin/login',
    element: <Login />
  },

  // ✅ RUTAS PROTEGIDAS CON SIDEBAR
  {
    path: '/admin',
    element: (
      <RutaProtegida>
        <AdminLayout />
      </RutaProtegida>
    ),
    children: [
      { path: 'usuarios', element: <Usuarios /> },
      { path: 'contactos', element: <ContactosAdmin /> },
      { path: 'categorias', element: <Categorias /> },
      { path: 'productos', element: <Productos /> },  
      { path: 'subir-imagenes', element: <SubirImagenes /> },
      { path: 'pedidosint', element: <Pedidosint /> },
      { path: 'listpedidos', element: <ListarpedidosCab /> },
      { path: 'reportes', element: <Reportes /> },

    
      { path: '*', element: <Navigate to="/admin/productos" /> }
    ]
  },

  { path: '*', element: <Navigate to="/" /> }
])
