import React, { useState, useEffect } from 'react';
import { openDB } from 'idb';

//componente de pantalla de carga inicial
function SplashScreen() {
  return (
    <div style={{
      background: '#fff',
      height: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <img src="/logo192.png" alt="logo" style={{ width: 100, height: 100 }} />
      <h1>PWA Act</h1>
    </div>
  );
}

function App() {
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [reminder, setReminder] = useState('');
  const isBrowser = typeof window !== 'undefined';
 
  //configuración inicial de la base de datos indexedDB
  let dbPromise = null;
  if (isBrowser) {
    dbPromise = openDB('todo-db', 2, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          db.createObjectStore('tasks', { keyPath: 'id' });
        }
        // Limpieza de datos antiguos con _id si es necesario
        if (oldVersion < 2) {
          console.log('Actualizando esquema de IndexedDB para eliminar _id');
        }
      },
    });
  }

  //función para cargar las tareas desde indexedDB o archivo local
  const loadTasks = async () => {
    if (!isBrowser) return;
    try {
      const db = await dbPromise;
      const existingTasks = await db.transaction('tasks').objectStore('tasks').getAll();
      
      //carga tareas simuladas desde JSON
      const response = await fetch('/data/tasks.json');
      let simulatedData = [];
      if (response.ok) {
        simulatedData = await response.json();
      } else {
        console.warn('No se pudo cargar tasks.json, usando datos locales');
      }

      //fusionar tareas simuladas con existentes evitando duplicados por id
      const tx = db.transaction('tasks', 'readwrite');
      for (const task of simulatedData) {
        const exists = existingTasks.some(existing => existing.id === task.id);
        if (!exists) {
          // eliminando_id si existe
          const normalizedTask = { id: task.id, text: task.text, done: task.done, reminder: task.reminder };
          await tx.store.put(normalizedTask);
        }
      }
      await tx.done;

      //carga las tareas desde IndexedDB
      const allTasks = await db.transaction('tasks').objectStore('tasks').getAll();
      //filtrar tareas vacías o invalidas
      const validTasks = allTasks.filter(task => task.text && task.reminder);
      setTasks(validTasks);
      console.log('Tareas cargadas:', validTasks);
    } catch (error) {
      console.log('Modo offline o error cargando tareas:', error);
      const db = await dbPromise;
      const localTasks = await db.transaction('tasks').objectStore('tasks').getAll();
      const validTasks = localTasks.filter(task => task.text && task.reminder);
      setTasks(validTasks);
      console.log('Tareas cargadas (offline):', validTasks);
    } finally {
      setLoading(false);
    }
  };
  //efecto que carga las tareas al iniciar la app
  useEffect(() => {
    if (!isBrowser) return;
    loadTasks();
  }, []);
  //función para agregar una nueva tarea
  const addTask = async () => {
    if (!newTask || !reminder) {
      alert('Por favor, completa el texto de la tarea y selecciona un recordatorio');
      return;
    }
    const task = { 
      id: Date.now(), 
      text: newTask, 
      done: false, 
      reminder: new Date(reminder).toISOString() 
    };
    //guarda la tarea en indexedDB o en memoria
    if (isBrowser) {
      try {
        const db = await dbPromise;
        const tx = db.transaction('tasks', 'readwrite');
        await tx.store.add(task);
        await tx.done;
        console.log('Tarea guardada en IndexedDB:', task);
        const updatedTasks = await db.transaction('tasks').objectStore('tasks').getAll();
        const validTasks = updatedTasks.filter(t => t.text && t.reminder);
        setTasks(validTasks);
      } catch (error) {
        console.error('Error guardando tarea:', error);
        setTasks([...tasks, task]);
      }
    } else {
      setTasks([...tasks, task]);
    }

    setNewTask('');
    setReminder('');
  };
  //muestra pantalla de carga si aún se están cargando las tareas
  if (loading) {
    return <SplashScreen />;
  }

  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      minHeight: '100vh', 
      fontFamily: 'Arial, sans-serif' 
    }}>
    {/* encabezado fijo superior */}
      <header style={{ 
        background: '#000', 
        color: '#fff', 
        padding: '10px', 
        textAlign: 'center', 
        position: 'fixed', 
        width: '100%', 
        top: 0, 
        zIndex: 1000 
      }}>
        <img src="/logo192.png" alt="logo" style={{ width: 50, height: 50, verticalAlign: 'middle' }} />
        <h1 style={{ display: 'inline', marginLeft: '10px' }}>PWA Act - App Shell</h1>
      </header>
      {/* barra de navegación */}
      <nav style={{ 
        background: '#333', 
        padding: '10px', 
        marginTop: '70px' 
      }}>
        <ul style={{ 
          listStyle: 'none', 
          display: 'flex', 
          justifyContent: 'space-around', 
          padding: 0 
        }}>
          <li><a href="/" style={{ color: '#fff', textDecoration: 'none' }}>Home</a></li>
          <li><a href="/tareas" style={{ color: '#fff', textDecoration: 'none' }}>Tareas</a></li>
          <li><a href="/config" style={{ color: '#fff', textDecoration: 'none' }}>Configuración</a></li>
        </ul>
      </nav>
      {/* contenido principal */}
      <main style={{ 
        flex: 1, 
        padding: '20px', 
        background: '#f8f9fa' 
      }}>
        <h2 style={{ color: '#333' }}>Lista de Tareas (Contenido Dinámico)</h2>
        <div style={{ marginBottom: '20px' }}>
          {/*campos para agregar nueva tarea */}
          <input
            value={newTask}
            onChange={e => setNewTask(e.target.value)}
            placeholder="Nueva tarea"
            style={{ padding: '10px', marginRight: '10px', width: '200px' }}
          />
          <input
            type="datetime-local"
            value={reminder}
            onChange={e => setReminder(e.target.value)}
            style={{ padding: '10px', marginRight: '10px' }}
          />
          <button
            onClick={addTask}
            style={{ padding: '10px 20px', background: '#007bff', color: 'white', border: 'none', borderRadius: '5px' }}
          >
            Agregar
          </button>
        </div>
          {/* listado de tareas renderizado dinámicamente */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
          gap: '20px',
          padding: '0 10px'
        }}>
          {tasks.map(t => (
            <div key={t.id} style={{
              background: '#fff',
              borderRadius: '8px',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              padding: '15px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px'
            }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold', color: '#333' }}>
                {t.text}
              </h3>
              <p style={{ margin: 0, fontSize: '14px', color: '#666' }}>
                Recordatorio: {new Date(t.reminder).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </main>
      {/* pie de página */}
      <footer style={{ 
        background: '#000', 
        color: '#fff', 
        padding: '10px', 
        textAlign: 'center' 
      }}>
        <p>© 2025 PWA Act - Desarrollado por Dulce MJ | Versión 1.0</p>
      </footer>
    </div>
  );
}

export default App;