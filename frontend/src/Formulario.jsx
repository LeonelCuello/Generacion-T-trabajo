import { useState, useEffect } from "react"
import "./Formulario.css"

export default function Formulario() {
  const [tablaSeleccionada, setTablaSeleccionada] = useState("platos")
  const [formData, setFormData] = useState({})
  const [data, setData] = useState([])
  const [mensajeError, setMensajeError] = useState("")
  const [mensajeExito, setMensajeExito] = useState("")

  const API_URL = "http://localhost:3000/api"

  const tablas = {
    proveedores: ["nombre", "cuit", "telefono", "email", "direccion", "ciudad", "provincia", "pais"],
    categorias: ["nombre", "descripcion"],
    platos: ["nombre", "descripcion", "precioCosto", "precioVenta", "stock", "idCategoria", "idProveedor"],
    clientes: ["dni", "nombre", "direccion", "ciudad", "codigoPostal", "telefono", "email"],
    empleados: ["nombre", "dni", "rol", "sueldo", "email", "fechaIngreso"],
    compras: ["fecha", "total", "idProveedor", "idEmpleado"],
    detallesCompras: ["idCompra", "idPlato", "cantidad"],
    pedidos: ["fecha", "total", "tipoPago", "idCliente", "idEmpleado"],
    detallesPedidos: ["idPedido", "idPlato", "cantidad"]
  }

  useEffect(() => {
    cargarDatos()
  }, [tablaSeleccionada])

  const cargarDatos = async () => {
    try {
      const res = await fetch(`${API_URL}/${tablaSeleccionada}`)
      const data = await res.json()
      setData(data)
    } catch {
      setMensajeError("Error al cargar datos del servidor")
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMensajeError("")
    setMensajeExito("")
    try {
      const res = await fetch(`${API_URL}/${tablaSeleccionada}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      })
      const result = await res.json()
      if (res.ok) {
        setMensajeExito(result.message)
        setFormData({})
        cargarDatos()
      } else {
        setMensajeError(result.error || "Los campos no tienen el formato indicado o no existen")
      }
    } catch {
      setMensajeError("Error de conexión con el servidor")
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm("¿Seguro que querés eliminar este registro?")) return
    const res = await fetch(`${API_URL}/${tablaSeleccionada}/${id}`, { method: "DELETE" })
    const result = await res.json()
    if (res.ok) {
      setMensajeExito(result.message)
      cargarDatos()
    } else {
      setMensajeError(result.error)
    }
  }

  return (
    <div className="container">
      <h1 className="titulo">🍽️ Restaurante Streambe</h1>
      <p className="subtitulo">Gestión de inventario, pedidos y personal</p>

      <select className="selector" value={tablaSeleccionada} onChange={(e) => setTablaSeleccionada(e.target.value)}>
        {Object.keys(tablas).map((tabla) => (
          <option key={tabla} value={tabla}>{tabla.charAt(0).toUpperCase() + tabla.slice(1)}</option>
        ))}
      </select>

      <form onSubmit={handleSubmit} className="form">
        {tablas[tablaSeleccionada].map((campo) => (
          <input
            key={campo}
            name={campo}
            value={formData[campo] || ""}
            onChange={handleChange}
            placeholder={campo}
            required
          />
        ))}
        <button type="submit">Agregar</button>
      </form>

      {mensajeError && <p className="error">{mensajeError}</p>}
      {mensajeExito && <p className="exito">{mensajeExito}</p>}

      <h2>Registros de {tablaSeleccionada.charAt(0).toUpperCase() + tablaSeleccionada.slice(1)}</h2>

      {data.length === 0 ? (
        <p>No hay registros en esta sección todavía.</p>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                {Object.keys(data[0]).map((col) => (
                  <th key={col}>{col}</th>
                ))}
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {data.map((fila) => (
                <tr key={fila.id || Object.values(fila).join("-")}>
                  {Object.values(fila).map((valor, i) => (
                    <td key={i}>{valor}</td>
                  ))}
                  <td>
                    <button className="btn-delete" onClick={() => handleDelete(fila[`id${tablaSeleccionada.slice(0, -1).charAt(0).toUpperCase() + tablaSeleccionada.slice(1, -1)}`])}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
