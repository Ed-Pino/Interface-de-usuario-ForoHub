document.getElementById('registerForm').addEventListener('submit', async function(event) {
    event.preventDefault(); // Evita el envío tradicional del formulario

    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const registerMessage = document.getElementById('register-message');
    const registerErrorMessage = document.getElementById('register-error-message');

    // Ocultar mensajes previos
    registerMessage.style.visibility = 'hidden';
    registerErrorMessage.style.visibility = 'hidden';

    try {
        const response = await fetch('http://localhost:8080/usuarios', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ nombre: name, correoElectronico: email, contrasena: password })
        });

        if (response.ok) { // Si la respuesta es 201 Created (o 200 OK)
            registerMessage.textContent = '¡Registro exitoso! Ahora puedes iniciar sesión.';
            registerMessage.style.visibility = 'visible';
            // Opcional: limpiar formulario o redirigir
            document.getElementById('registerForm').reset(); 
            // Después de un breve tiempo, redirigir al login
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 3000); // Redirige después de 3 segundos
            
        } else {
            const errorData = await response.json();
            let errorMessageText = 'Error en el registro.';
            if (errorData.errors && errorData.errors.length > 0) {
                // Si la API devuelve errores de validación, mostrarlos
                errorMessageText += ' Errores: ' + errorData.errors.map(err => `${err.field}: ${err.error}`).join(', ');
            } else if (errorData.message) {
                errorMessageText = errorData.message;
            }
            registerErrorMessage.textContent = errorMessageText;
            registerErrorMessage.style.visibility = 'visible';
            console.error('Error al registrar usuario:', response.status, errorData);
        }
    } catch (error) {
        registerErrorMessage.textContent = 'Error de red. No se pudo conectar con el servidor.';
        registerErrorMessage.style.visibility = 'visible';
        console.error('Error de red o del servidor:', error);
    }
});