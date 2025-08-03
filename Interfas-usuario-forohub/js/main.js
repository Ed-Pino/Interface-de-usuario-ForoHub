document.addEventListener('DOMContentLoaded', async () => {
    const token = localStorage.getItem('jwtToken');
    if (!token) {
        // Si no hay token, redirigir al login
        window.location.href = 'login.html';
        return;
    }

    const topicsListDiv = document.getElementById('topics-list');

    try {
        const response = await fetch('http://localhost:8080/topicos', {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            topicsListDiv.innerHTML = ''; // Limpiar el mensaje de "Cargando tópicos..."

            if (data.content && data.content.length > 0) {
                data.content.forEach(topic => {
                    const topicElement = document.createElement('div');
                    topicElement.className = 'topic-item';
                    topicElement.innerHTML = `
                        <h3>${topic.titulo}</h3>
                        <p><strong>Mensaje:</strong> ${topic.mensaje}</p>
                        <p><strong>Autor:</strong> ${topic.autor}</p>
                        <p><strong>Curso:</strong> ${topic.curso}</p>
                        <p><strong>Estado:</strong> ${topic.status}</p>
                        <p><strong>Fecha:</strong> ${new Date(topic.fechaCreacion).toLocaleString()}</p>
                    `;
                    topicsListDiv.appendChild(topicElement);
                });
            } else {
                topicsListDiv.innerHTML = '<p>No hay tópicos disponibles. ¡Crea uno!</p>';
            }
        } else if (response.status === 401 || response.status === 403) {
            // Token inválido o expirado, redirigir al login
            alert('Sesión expirada o no autorizada. Por favor, inicia sesión de nuevo.');
            localStorage.removeItem('jwtToken'); // Limpiar token inválido
            window.location.href = 'login.html';
        } else {
            console.error('Error al cargar tópicos:', response.status, response.statusText);
            topicsListDiv.innerHTML = '<p style="color: red;">Error al cargar los tópicos.</p>';
        }
    } catch (error) {
        console.error('Error de red al cargar tópicos:', error);
        topicsListDiv.innerHTML = '<p style="color: red;">No se pudo conectar con el servidor.</p>';
    }
});

// Lógica para el botón de cerrar sesión
document.getElementById('logoutButton').addEventListener('click', () => {
    localStorage.removeItem('jwtToken'); // Elimina el token
    window.location.href = 'login.html'; // Redirige al login
});

// Lógica para el formulario de creación de tópicos
document.getElementById('createTopicForm').addEventListener('submit', async function(event) {
    event.preventDefault(); // Evita el envío tradicional del formulario

    const token = localStorage.getItem('jwtToken');
    if (!token) {
        alert('No estás autenticado. Por favor, inicia sesión.');
        window.location.href = 'login.html';
        return;
    }

    const title = document.getElementById('topicTitle').value;
    const message = document.getElementById('topicMessage').value;
    const createTopicMessage = document.getElementById('create-topic-message');

    // Aquí necesitamos el ID del usuario. Lo obtenemos decodificando el token.
    // Esto es una simplificación, en un app real usarías una librería JWT para decodificar.
    // Por ahora, asumimos que el usuario autenticado tiene ID 1 (test.user@forohub.com)
    // Opcional: Podríamos extraer el ID del usuario del token JWT si lo incluimos como un claim.
    // Por simplicidad en el frontend, asumimos que 'test.user@forohub.com' tiene ID 1.
    const userId = 1; // Asumimos que el usuario autenticado es el de prueba con ID 1
    const courseId = 1; // Asumimos que el curso es el de prueba con ID 1

    try {
        const response = await fetch('http://localhost:8080/topicos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                titulo: title,
                mensaje: message,
                id_usuario: userId,
                id_curso: courseId
            })
        });

        if (response.ok) {
            createTopicMessage.textContent = 'Tópico publicado con éxito.';
            createTopicMessage.style.color = 'green';
            document.getElementById('topicTitle').value = ''; // Limpiar formulario
            document.getElementById('topicMessage').value = '';
            // Recargar la lista de tópicos para mostrar el nuevo
            location.reload(); // Recarga la página para mostrar el nuevo tópico
        } else {
            const errorData = await response.json();
            createTopicMessage.textContent = `Error al publicar tópico: ${errorData.message || 'Desconocido'}`;
            createTopicMessage.style.color = 'red';
            console.error('Error al publicar tópico:', response.status, errorData);
        }
    } catch (error) {
        createTopicMessage.textContent = 'Error de red. No se pudo conectar al servidor.';
        createTopicMessage.style.color = 'red';
        console.error('Error de red al publicar tópico:', error);
    }
});