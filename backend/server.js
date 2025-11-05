const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

const DATA_FILE = "./restaurante.json";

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
};

if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(
    DATA_FILE,
    JSON.stringify({
      ProveedorInsumo: [],
      CategoriaPlato: [],
      Plato: [],
      Cliente: [],
      EmpleadoRestaurante: [],
      CompraInsumo: [],
      DetalleCompraInsumo: [],
      Pedido: [],
      DetallePedido: []
    }, null, 2)
  );
}

function leerDatos() {
  return JSON.parse(fs.readFileSync(DATA_FILE));
}

function guardarDatos(datos) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(datos, null, 2));
}

function crearEndpoints(tablaNombre, claveJSON) {
  app.get(`/api/${tablaNombre}`, (req, res) => {
    const datos = leerDatos();
    res.json(datos[claveJSON]);
  });

  app.post(`/api/${tablaNombre}`, (req, res) => {
    const columnas = tablas[tablaNombre];
    if (!columnas) return res.status(400).json({ error: "Tabla no válida" });

    const datos = leerDatos();
    const tabla = datos[claveJSON];

    try {
      const nuevo = {};
      for (const campo of columnas) {
        if (!(campo in req.body)) {
          return res.status(400).json({ error: `Falta el campo ${campo}` });
        }
        nuevo[campo] = req.body[campo];
      }

      const idCampo = `id${tablaNombre.charAt(0).toUpperCase() + tablaNombre.slice(1, -1)}`;
      nuevo[idCampo] = tabla.length > 0 ? tabla[tabla.length - 1][idCampo] + 1 : 1;

      tabla.push(nuevo);
      guardarDatos(datos);
      res.json({ message: `${tablaNombre} agregado correctamente`, id: nuevo[idCampo] });
    } catch (err) {
      res.status(400).json({ error: "Error al agregar registro" });
    }
  });

  app.delete(`/api/${tablaNombre}/:id`, (req, res) => {
    const { id } = req.params;
    const datos = leerDatos();
    const tabla = datos[claveJSON];

    const idCampo = `id${tablaNombre.charAt(0).toUpperCase() + tablaNombre.slice(1, -1)}`;
    const index = tabla.findIndex(r => r[idCampo] == id);

    if (index === -1) return res.status(404).json({ error: "Registro no encontrado" });

    tabla.splice(index, 1);
    guardarDatos(datos);
    res.json({ message: `${tablaNombre} con ID ${id} eliminado correctamente` });
  });
}

// Endpoints adaptados a las claves reales del JSON
crearEndpoints("proveedores", "ProveedorInsumo");
crearEndpoints("categorias", "CategoriaPlato");
crearEndpoints("platos", "Plato");
crearEndpoints("clientes", "Cliente");
crearEndpoints("empleados", "EmpleadoRestaurante");
crearEndpoints("compras", "CompraInsumo");
crearEndpoints("detallesCompras", "DetalleCompraInsumo");
crearEndpoints("pedidos", "Pedido");
crearEndpoints("detallesPedidos", "DetallePedido");

const PORT = 3000;
app.listen(PORT, () => console.log(`Servidor del restaurante activo en puerto ${PORT}`));
