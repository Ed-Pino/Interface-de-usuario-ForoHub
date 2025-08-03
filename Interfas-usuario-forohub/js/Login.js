document.getElementById('loginForm').addEventListener('submit', async function(event) {
    event.preventDefault(); // Evita que el formulario se envíe de la forma tradicional

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const errorMessage = document.getElementById('error-message');

    try {
        const response = await fetch('http://localhost:8080/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        if (response.ok) { // Si la respuesta es 200 OK
            const data = await response.json();
            localStorage.setItem('jwtToken', data.token); // Guarda el token en el almacenamiento local del navegador
            window.location.href = 'index.html'; // Redirige a la página principal
        } else {
            // Manejar errores de respuesta (ej. 401 Unauthorized, 403 Forbidden)
            errorMessage.textContent = 'Credenciales inválidas o error al iniciar sesión.';
            errorMessage.style.visibility = 'visible';
            console.error('Error al iniciar sesión:', response.status, response.statusText);
        }
    } catch (error) {
        // Manejar errores de red o del servidor
        errorMessage.textContent = 'No se pudo conectar con el servidor. Intenta de nuevo más tarde.';
        errorMessage.style.visibility = 'visible';
        console.error('Error de red o del servidor:', error);
    }
});