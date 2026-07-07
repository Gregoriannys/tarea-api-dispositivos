import { useState, useEffect } from 'react';

function App() {

  const [vista, setVista] = useState('listar');


  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [mensajeExito, setMensajeExito] = useState('');

  // 1. Estados para GET (Listar)
  const [listaObjetos, setListaObjetos] = useState([]);

  // 2. Estados para GET BY ID (Buscar)
  const [busquedaId, setBusquedaId] = useState('');
  const [objetoEncontrado, setObjetoEncontrado] = useState(null);

  // 3. Estados para POST (Agregar)
  const [postNombre, setPostNombre] = useState('');
  const [postAño, setPostAño] = useState('');
  const [postPrecio, setPostPrecio] = useState('');

  // 4. Estados para PUT (Modificar)
  const [putId, setPutId] = useState('');
  const [putNombre, setPutNombre] = useState('');
  const [putAño, setPutAño] = useState('');
  const [putPrecio, setPutPrecio] = useState('');

  // 5. Estados para DELETE (Eliminar)
  const [deleteId, setDeleteId] = useState('');

  // Estado para activar el feedback visual rojo/verde de Bootstrap
  const [formEnviado, setFormEnviado] = useState(false);

  const API_URL = 'https://api.restful-api.dev/objects';

  // Cargar lista inicial por defecto
  useEffect(() => {
    if (vista === 'listar') obtenerTodos();
  }, [vista]);


  const cambiarVista = (nuevaVista) => {
    setVista(nuevaVista);
    setError('');
    setMensajeExito('');
    setObjetoEncontrado(null);
    setFormEnviado(false);
  };


  const obtenerTodos = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error('Error al cargar la lista.');
      const data = await response.json();
      setListaObjetos(data.slice(0, 8)); // Muestra solo 8 de la api
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };


  const buscarPorId = async (e) => {
    e.preventDefault();
    if (!busquedaId.trim()) {
      setError('Escribe un ID para buscar.');
      return;
    }
    setLoading(true);
    setError('');
    setObjetoEncontrado(null);
    try {
      const response = await fetch(`${API_URL}/${busquedaId}`);
      if (!response.ok) throw new Error('No se encontró ningún objeto con ese ID.');
      const data = await response.json();
      setObjetoEncontrado(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };


  const ejecutarPOST = async (e) => {
    e.preventDefault();
    setFormEnviado(true);

    // Validaciones
    const nombreValido = postNombre.trim() !== '';
    const añoValido = /^\d{4}$/.test(postAño);
    const precioValido = /^\d+(\.\d{1,2})?$/.test(postPrecio) && parseFloat(postPrecio) >= 0;

    if (!nombreValido || !añoValido || !precioValido) return;

    setLoading(true);
    setError('');
    setMensajeExito('');

    const estructuraData = {
      name: postNombre,
      data: { year: parseInt(postAño), price: parseFloat(postPrecio) }
    };

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(estructuraData)
      });
      const data = await response.json();

      setMensajeExito(`¡Creado con éxito! COPIA ESTE ID: ${data.id}`);
      // Limpiar campos
      setPostNombre(''); setPostAño(''); setPostPrecio('');
      setFormEnviado(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };


  const ejecutarPUT = async (e) => {
    e.preventDefault();
    if (!putId.trim() || !putNombre.trim() || !putAño.trim() || !putPrecio.trim()) {
      setError('Todos los campos son obligatorios para actualizar.');
      return;
    }

    setLoading(true);
    setError('');
    setMensajeExito('');

    const estructuraData = {
      name: putNombre,
      data: { year: parseInt(putAño), price: parseFloat(putPrecio) }
    };

    try {
      const response = await fetch(`${API_URL}/${putId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(estructuraData)
      });

      if (!response.ok) throw new Error('No se pudo actualizar. Verifica que el ID sea correcto.');

      setMensajeExito(`¡Dispositivo con ID ${putId} modificado correctamente (PUT)!`);
      setPutId(''); setPutNombre(''); setPutAño(''); setPutPrecio('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };


  const ejecutarDELETE = async (e) => {
    e.preventDefault();
    if (!deleteId.trim()) {
      setError('Por favor, introduce un ID para eliminar.');
      return;
    }

    setLoading(true);
    setError('');
    setMensajeExito('');

    try {
      const response = await fetch(`${API_URL}/${deleteId}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Error en el servidor o el ID no existe.');

      setMensajeExito(`¡El dispositivo con ID: ${deleteId} ha sido eliminado (DELETE)!`);
      setDeleteId('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: '800px' }}>

      <div className="text-center mb-4">
        <h2 className="fw-bold text-dark">Dispositivos de API</h2>
        <p className="text-muted small">Restful</p>
        
      </div>

      
      
      {/* Menu de navegacion */}
      <div className="btn-group w-100 mb-4 shadow-sm">
        <button className={`btn ${vista === 'listar' ? 'btn-dark' : 'btn-outline-dark'}`} onClick={() => cambiarVista('listar')}>GET (Listar)</button>
        <button className={`btn ${vista === 'buscar' ? 'btn-dark' : 'btn-outline-dark'}`} onClick={() => cambiarVista('buscar')}>GET BY ID</button>
        <button className={`btn ${vista === 'crear' ? 'btn-dark' : 'btn-outline-dark'}`} onClick={() => cambiarVista('crear')}>POST (Agregar)</button>
        <button className={`btn ${vista === 'modificar' ? 'btn-dark' : 'btn-outline-dark'}`} onClick={() => cambiarVista('modificar')}>PUT (Editar)</button>
        <button className={`btn ${vista === 'eliminar' ? 'btn-dark' : 'btn-outline-dark'}`} onClick={() => cambiarVista('eliminar')}>DELETE (Borrar)</button>
      </div>

      {/* Alertas globales */}
      {loading && <div className="alert alert-secondary text-center py-2">Procesando...</div>}
      {error && <div className="alert alert-danger py-2">{error}</div>}
      {mensajeExito && <div className="alert alert-success py-2 fw-bold">{mensajeExito}</div>}

      {/* PANTALLA 1: GET (LISTAR) */}
      {vista === 'listar' && (
        <div className="row g-3">
          <h5 className="text-secondary mb-1">Dispositivos Base en la API:</h5>
          {listaObjetos.map(obj => (
            <div className="col-md-6" key={obj.id}>
              <div className="card shadow-sm p-3 bg-white border-0 rounded-3">
                <span className="text-muted font-monospace small">ID: {obj.id}</span>
                <h6 className="fw-bold my-1">{obj.name}</h6>
                <small className="text-success">
                  {obj.data ? `Año: ${obj.data.year || obj.data.Year || 'N/A'} | Price: $${obj.data.price || obj.data.Price || '0'}` : 'Sin detalles'}
                </small>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PANTALLA 2: GET BY ID */}
      {vista === 'buscar' && (
        <div className="card p-4 border-0 shadow-sm bg-white rounded-3">
          <h5 className="fw-bold mb-3">Buscar por ID</h5>
          <form onSubmit={buscarPorId} className="input-group">
            <input type="text" className="form-control" placeholder="Pega el ID aquí..." value={busquedaId} onChange={e => setBusquedaId(e.target.value)} />
            <button type="submit" className="btn btn-dark">Buscar</button>
          </form>

          {objetoEncontrado && (
            <div className="mt-3 p-3 bg-light rounded border">
              <h6 className="fw-bold text-primary mb-1">{objetoEncontrado.name}</h6>
              <p className="mb-1 small"><strong>Año:</strong> {objetoEncontrado.data?.year || objetoEncontrado.data?.Year || 'N/A'}</p>
              <p className="mb-0 small"><strong>Precio:</strong> ${objetoEncontrado.data?.price || objetoEncontrado.data?.Price || 'N/A'}</p>
            </div>
          )}
        </div>
      )}

      {/* PANTALLA 3: POST (AGREGAR NUEVO) */}
      {vista === 'crear' && (
        <div className="card p-4 border-0 shadow-sm bg-white rounded-3">
          <h5 className="fw-bold mb-3 text-success">Agregar Registro (POST)</h5>
          <form onSubmit={ejecutarPOST} noValidate>
            <div className="mb-3">
              <label className="form-label small fw-bold">Nombre</label>
              <input type="text" className={`form-control ${formEnviado ? (postNombre.trim() ? 'is-valid' : 'is-invalid') : ''}`} placeholder="Ej: PlayStation 5" value={postNombre} onChange={e => setPostNombre(e.target.value)} />
              <div className="invalid-feedback">El nombre es requerido.</div>
            </div>
            <div className="mb-3">
              <label className="form-label small fw-bold">Año</label>
              <input type="text" className={`form-control ${formEnviado ? (/^\d{4}$/.test(postAño) ? 'is-valid' : 'is-invalid') : ''}`} placeholder="Ej: 2024" value={postAño} onChange={e => setPostAño(e.target.value)} />
              <div className="invalid-feedback">Ingresa un año valido de 4 numeros.</div>
            </div>
            <div className="mb-3">
              <label className="form-label small fw-bold">Precio (USD)</label>
              <input type="text" className={`form-control ${formEnviado ? (/^\d+(\.\d{1,2})?$/.test(postPrecio) && parseFloat(postPrecio) >= 0 ? 'is-valid' : 'is-invalid') : ''}`} placeholder="Ej: 499.99" value={postPrecio} onChange={e => setPostPrecio(e.target.value)} />
              <div className="invalid-feedback">El precio debe ser un numero positivo.</div>
            </div>
            <button type="submit" className="btn btn-success w-100">POST (Agregar)</button>
          </form>
        </div>
      )}

      {/* PANTALLA 4: PUT (MODIFICAR) */}
      {vista === 'modificar' && (
        <div className="card p-4 border-0 shadow-sm bg-white rounded-3">
          <h5 className="fw-bold mb-3 text-warning text-dark">Modificar Datos (PUT)</h5>
          <form onSubmit={ejecutarPUT}>
            <div className="mb-3">
              <label className="form-label small fw-bold text-danger">ID del objeto que creaste</label>
              <input type="text" className="form-control border-danger" placeholder="Pega el ID del objeto que quieres editar..." value={putId} onChange={e => setPutId(e.target.value)} />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-bold">Nuevo Nombre</label>
              <input type="text" className="form-control" placeholder="Ej: PlayStation 5 Slim" value={putNombre} onChange={e => setPutNombre(e.target.value)} />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-bold">Nuevo Año</label>
              <input type="text" className="form-control" placeholder="Ej: 2025" value={putAño} onChange={e => setPutAño(e.target.value)} />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-bold">Nuevo Precio</label>
              <input type="text" className="form-control" placeholder="Ej: 449.99" value={putPrecio} onChange={e => setPutPrecio(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-warning w-100 fw-bold">PUT (Modificar)</button>
          </form>
        </div>
      )}

      {/* PANTALLA 5: DELETE (ELIMINAR) */}
      {vista === 'eliminar' && (
        <div className="card p-4 border-0 shadow-sm bg-white rounded-3">
          <h5 className="fw-bold mb-3 text-danger">Eliminar Registro (DELETE)</h5>
          <form onSubmit={ejecutarDELETE}>
            <div className="mb-3">
              <label className="form-label small fw-bold">ID del objeto a borrar</label>
              <input type="text" className="form-control" placeholder="Pega el ID del objeto que quieres eliminar..." value={deleteId} onChange={e => setDeleteId(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-danger w-100 fw-bold">DELETE (Eliminar)</button>
          </form>
        </div>
      )}

    </div>
  );
}

export default App;