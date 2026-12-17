# Proyecto guardado: Recepcionista con IA para Amatista Dental

Guardado el 17-dic-2026 a pedido del dueño («Guarda ese proyecto»). **No empezado.** Aquí no hay código.

## Origen
- Reel de referencia: https://www.instagram.com/reel/DgwPQkIikDL/ («Véndele esto a una clínica dental por $2,000», 43 s). Visto completo; fotogramas revisados.
- Qué hace el agente del reel:
  1. A las 11 p. m. la paciente manda un audio («me duele la muela»).
  2. El agente lo escucha y entiende qué le pasa.
  3. Revisa la agenda del doctor, ofrece mañana 9:00, agenda la cita, crea la ficha y manda la ubicación.
  4. En la mañana le manda al doctor «5 pacientes agendados mientras dormía».
  5. Manda recordatorio y confirmación de cada cita.
  6. Cierre: «comenta CITA y te mando el flujo».

## Lo que hay hoy en Amatista (leído el 17-dic-2026, solo lectura)
- Supabase propio «Amatista Dental» (`sdxyqaawxomnfhyaxuyo`). Tablas: `citas` (hora, empleado, servicio, `recordatorio_estado`, `recordatorio_enviado_at`), `cita_servicios`, `servicios`, `clientes`, `empleados`, `ajustes_negocio`.
- **102 pacientes, pero solo 2 citas en total**; la última se creó el 18-jul-2026. **La agenda del sistema no se usa.**
- **No tiene WhatsApp conectado.**

## Opciones que se le dieron al dueño (no eligió todavía)
- **A. Primero la agenda, después el agente:** la clínica anota sus citas en el sistema y el agente agenda solo en horas libres. Es lo que muestra el video.
- **B. El agente atiende y pasa el caso:** de noche contesta audios y mensajes, toma los datos y el horario preferido, y deja una «solicitud de cita» que la doctora confirma en la mañana. No depende de la agenda.
- **C. Solo recordatorios:** recordatorio y confirmación de las citas anotadas.

## Lo que falta para cualquier opción
- Un número de WhatsApp Business de Amatista conectado por la vía oficial.
- **Costos:** la IA cobra centavos por audio o mensaje. Los recordatorios son plantilla de aviso, ≈ US$ 0.0113 cada uno. Contestar en las 24 horas después de que la paciente escriba es gratis hasta 1,000 al mes por número (Meta, tarifa vigente desde el 1-oct-2026).
- Permiso de la doctora para que una IA conteste en nombre de la clínica.
- Repo de Amatista (clonado de Deluxe, Vite/TS): no está en esta sesión; pedir acceso cuando se retome.
