(function (root) {
  const dialogue = (speaker, cue, prompt, options, correct, hint) => ({ type: 'dialogue', speaker, cue, prompt, options, correct, hint });
  const build = (cue, words, answer, hint) => ({ type: 'build', cue, prompt: 'Ordena las palabras para expresar la idea.', words: words.split('|'), answer, hint });
  const read = (cue, prompt, options, correct, hint) => ({ type: 'read', speaker: 'Comprensión', cue, prompt, options, correct, hint });
  const catalog = [
    {
      id: 'meeting', goal: 'work', icon: 'mail', title: 'Confirma una reunión por correo',
      setting: 'Oficina · Correo electrónico', description: 'Responde a una invitación, confirma la hora y entiende los detalles de una reunión.', focus: 'dialogue',
      steps: [
        dialogue('Correo de Maya', 'Hi! Can you join the meeting on Tuesday at 10 a.m.?', '¿Cómo confirmas tu asistencia de manera profesional?',
          ['I don’t know the meeting.', 'Yes, Tuesday at 10 works for me.', 'Can you cancel the meeting?'], 1, 'Para confirmar que el horario te conviene, usa “works for me”.'),
        build('Estaré allí a las diez.', 'at|I’ll|ten.|be|there', 'I’ll be there at ten.', 'Empieza por “I’ll be there” y añade la hora con “at”.'),
        read('Great! The meeting is in Room 204. Please bring the sales report.', '¿Qué tienes que llevar a la reunión?',
          ['El informe de ventas', 'Una lista de invitados', 'Tu portátil'], 0, 'Busca lo que aparece justo después de “Please bring”.'),
        dialogue('Correo de Maya', 'Could you share the agenda before the meeting?', '¿Cómo dices que enviarás el orden del día?',
          ['I’ll send the agenda today.', 'I’ll move the meeting.', 'I don’t have a room.'], 0, '“Agenda” significa orden del día; “send” es enviar.'),
        build('Gracias por la invitación.', 'the|Thanks|invitation.|for', 'Thanks for the invitation.', 'Para agradecer algo, usa “Thanks for” seguido del motivo.'),
      ],
      phrases: [['Tuesday at 10 works for me.', 'El martes a las 10 me viene bien.'], ['I’ll be there at ten.', 'Estaré allí a las diez.'], ['Thanks for the invitation.', 'Gracias por la invitación.']],
    },
    {
      id: 'delay', goal: 'work', icon: 'clock', title: 'Avisa de un retraso',
      setting: 'Equipo · Chat de trabajo', description: 'Explica un imprevisto y acuerda una nueva hora de entrega.', focus: 'dialogue',
      steps: [
        read('The slides are due at noon. Please send a copy to Elena, too.', '¿A quién más debes enviarlas?', ['A todo el equipo', 'A Elena', 'A nadie más'], 1, '“Too” indica que hay una persona adicional.'),
        dialogue('Chat de Jordan', 'Can you send the slides by noon?', '¿Cómo dices que las diapositivas se retrasarán?',
          ['I’ll need a little more time.', 'I sent them yesterday.', 'Noon works perfectly.'], 0, '“I’ll need” anuncia lo que necesitas; “more time” significa más tiempo.'),
        build('Puedo enviarlas a las dos.', 'at|send|I|two.|can|them', 'I can send them at two.', 'Pon “can” antes del verbo “send”.'),
        dialogue('Chat de Jordan', 'Is there anything I can do to help?', '¿Cómo pides que revise la primera diapositiva?',
          ['Could you check the first slide?', 'Could you cancel tomorrow?', 'Did you get my email?'], 0, '“Could you check” introduce una petición de revisión.'),
        build('Gracias por tu paciencia.', 'your|Thanks|patience.|for', 'Thanks for your patience.', 'Usa “Thanks for” para agradecer algo.'),
      ],
      phrases: [['I’ll need a little more time.', 'Necesitaré un poco más de tiempo.'], ['I can send them at two.', 'Puedo enviarlas a las dos.'], ['Thanks for your patience.', 'Gracias por tu paciencia.']],
    },
    {
      id: 'helpdesk', goal: 'work', icon: 'chat', title: 'Pide ayuda al soporte',
      setting: 'Oficina · Soporte técnico', description: 'Describe un problema de acceso y sigue las instrucciones del equipo de soporte.', focus: 'build',
      steps: [
        build('Veo un mensaje de error.', 'message.|an|I|error|see', 'I see an error message.', 'El artículo “an” va antes de “error”.'),
        dialogue('Chat de soporte', 'Hi! What seems to be the problem?', '¿Cómo explicas que no puedes iniciar sesión?',
          ['My keyboard works.', 'I can’t log in.', 'I need a new meeting.'], 1, '“Log in” significa iniciar sesión.'),
        read('Please reset your password before you try again.', '¿Qué debes hacer primero?', ['Cambiar la contraseña', 'Reiniciar el equipo', 'Cerrar el chat'], 0, '“Reset your password” significa restablecer la contraseña.'),
        dialogue('Chat de soporte', 'Can you access your account now?', '¿Cómo dices que ya funciona?',
          ['I lost the account.', 'Yes, it works now. Thanks!', 'I’m still waiting for access.'], 1, '“It works now” indica que el problema está resuelto.'),
        build('¿Puedes enviarme el enlace?', 'send|link?|Can|me|you|the', 'Can you send me the link?', 'En una petición, el orden es “Can you” seguido del verbo.'),
      ],
      phrases: [['I can’t log in.', 'No puedo iniciar sesión.'], ['I see an error message.', 'Veo un mensaje de error.'], ['Can you send me the link?', '¿Puedes enviarme el enlace?']],
    },
    {
      id: 'boarding', goal: 'travel', icon: 'plane', title: 'Encuentra tu puerta de embarque',
      setting: 'Aeropuerto · Mostrador', description: 'Localiza tu vuelo, pregunta por tu puerta y confirma a qué hora empieza el embarque.', focus: 'dialogue',
      steps: [
        dialogue('Agente del aeropuerto', 'Hello! How can I help you?', '¿Cómo preguntas por la puerta B12?',
          ['Is this my suitcase?', 'How much is the ticket?', 'Where is Gate B12?'], 2, '“Where” pregunta por un lugar; “gate” es la puerta de embarque.'),
        build('¿A qué hora empieza el embarque?', 'boarding|start?|What|does|time', 'What time does boarding start?', 'Empieza con “What time” y luego usa “does”.'),
        read('Flight 602: Gate B12. Boarding starts at 3:45 p.m.', '¿Cuándo empieza el embarque?', ['A las 3:45 p. m.', 'A las 6:02 p. m.', 'A las 12:00 p. m.'], 0, 'Fíjate en la hora después de “Boarding starts at”.'),
        dialogue('Agente del aeropuerto', 'May I see your boarding pass?', '¿Cómo respondes al entregar tu pase?',
          ['Where do I pay?', 'Sure, here it is.', 'I don’t want a window seat.'], 1, '“Here it is” sirve al entregar lo que te han pedido.'),
        build('¿Dónde están los baños?', 'restrooms?|are|Where|the', 'Where are the restrooms?', 'Usa “are” porque “restrooms” es plural.'),
      ],
      phrases: [['Where is Gate B12?', '¿Dónde está la puerta B12?'], ['What time does boarding start?', '¿A qué hora empieza el embarque?'], ['Sure, here it is.', 'Claro, aquí está.']],
    },
    {
      id: 'hotel', goal: 'travel', icon: 'map', title: 'Regístrate en el hotel',
      setting: 'Hotel · Recepción', description: 'Confirma tu reserva y descubre qué servicios están incluidos.', focus: 'read',
      steps: [
        read('Breakfast is served on the first floor from 7 a.m. to 10 a.m.', '¿En qué piso se sirve el desayuno?',
          ['En el primer piso', 'En el séptimo piso', 'En el décimo piso'], 0, '“First floor” indica el piso; las otras cifras son horas.'),
        dialogue('Recepcionista', 'Welcome! Do you have a reservation?', '¿Cómo confirmas una reserva a nombre de Rivera?',
          ['I need a taxi.', 'Yes, it’s under Rivera.', 'No, the hotel is full.'], 1, '“It’s under” indica a nombre de quién está la reserva.'),
        build('¿Está incluido el desayuno?', 'included?|breakfast|Is', 'Is breakfast included?', 'Empieza por “Is” para hacer esta pregunta.'),
        dialogue('Recepcionista', 'Would you like one key card or two?', '¿Cómo pides dos tarjetas?',
          ['Two, please.', 'A single room, please.', 'Tomorrow at two.'], 0, '“Two, please” indica una cantidad de forma cortés.'),
        build('¿Puedo salir más tarde?', 'out|I|check|Can|later?', 'Can I check out later?', '“Check out” significa dejar la habitación y completar la salida.'),
      ],
      phrases: [['Yes, it’s under Rivera.', 'Sí, está a nombre de Rivera.'], ['Is breakfast included?', '¿Está incluido el desayuno?'], ['Can I check out later?', '¿Puedo hacer el check-out más tarde?']],
    },
    {
      id: 'train', goal: 'travel', icon: 'route', title: 'Compra un boleto de tren',
      setting: 'Estación · Boletería', description: 'Pide un boleto y ubica el andén correcto antes de salir.', focus: 'build',
      steps: [
        build('¿Desde qué andén sale el tren?', 'leave|Which|from?|the|does|platform|train', 'Which platform does the train leave from?', 'Empieza por “Which platform” y sigue con “does the train leave from?”.'),
        dialogue('Agente de boletería', 'One way or round trip?', '¿Cómo pides ida y vuelta?',
          ['A round-trip ticket, please.', 'A window seat, please.', 'A one-way ticket, please.'], 0, '“Round trip” significa ida y vuelta.'),
        read('Train to Brighton: departure at 12:15, platform 4.', '¿Desde qué andén sale el tren?', ['Andén 12', 'Andén 4', 'Andén 15'], 1, '“Platform” es el andén; “departure” indica la salida.'),
        dialogue('Agente de boletería', 'The next train leaves at 2 p.m. Does that work for you?', '¿Cómo aceptas el nuevo horario?',
          ['Yes, that works for me.', 'The platform is on the left.', 'I arrived at two yesterday.'], 0, '“That works for me” significa que el horario te conviene.'),
        build('¿Puedo pagar con tarjeta?', 'card?|pay|Can|by|I', 'Can I pay by card?', 'Para el método de pago, usa “by card”.'),
      ],
      phrases: [['A round-trip ticket, please.', 'Un boleto de ida y vuelta, por favor.'], ['Which platform does the train leave from?', '¿Desde qué andén sale el tren?'], ['Can I pay by card?', '¿Puedo pagar con tarjeta?']],
    },
    {
      id: 'coffee', goal: 'daily', icon: 'cup', title: 'Haz un pedido en una cafetería',
      setting: 'Cafetería · Mostrador', description: 'Pide tu bebida, indica si es para llevar y elige cómo pagar.', focus: 'dialogue',
      steps: [
        dialogue('Barista', 'Hi! What can I get you?', '¿Cómo pides un café con leche de avena?',
          ['Can I have the menu tomorrow?', 'A coffee with oat milk, please.', 'A tea without milk, please.'], 1, '“Oat milk” significa leche de avena.'),
        build('Para llevar, por favor.', 'please.|go,|To', 'To go, please.', '“To go” indica que el pedido es para llevar.'),
        read('Today’s special: any coffee and a cookie for $5.', '¿Qué incluye la oferta?', ['Té y una galleta', 'Café y un sándwich', 'Café y una galleta'], 2, '“Cookie” significa galleta.'),
        dialogue('Barista', 'Would you like a receipt?', '¿Cómo dices que no necesitas el recibo?',
          ['No, thank you.', 'Yes, an extra coffee.', 'I don’t have cash.'], 0, '“No, thank you” rechaza el ofrecimiento con amabilidad.'),
        build('¿Aceptan tarjetas?', 'cards?|take|Do|you', 'Do you take cards?', 'En esta pregunta, pon “Do you” antes de “take”.'),
      ],
      phrases: [['A coffee with oat milk, please.', 'Un café con leche de avena, por favor.'], ['To go, please.', 'Para llevar, por favor.'], ['Do you take cards?', '¿Aceptan tarjetas?']],
    },
    {
      id: 'store', goal: 'daily', icon: 'bag', title: 'Encuentra tu talla en una tienda',
      setting: 'Tienda · Ropa', description: 'Pide otra talla e interpreta las indicaciones de una tienda.', focus: 'build',
      steps: [
        build('¿Puedo probármelo?', 'it|I|on?|Can|try', 'Can I try it on?', 'Coloca “it” entre “try” y “on”.'),
        dialogue('Dependiente', 'Can I help you find anything?', '¿Cómo preguntas si tienen la prenda en talla mediana?',
          ['Is this on sale?', 'Where is the exit?', 'Do you have this in a medium?'], 2, '“In a medium” indica la talla mediana.'),
        read('Fitting rooms are next to the checkout.', '¿Dónde están los probadores?', ['En la entrada', 'Al lado de la caja', 'En otro piso'], 1, '“Next to” significa al lado de.'),
        dialogue('Dependiente', 'How does it fit?', '¿Cómo dices que te queda un poco grande?',
          ['It’s a little big.', 'It looks blue.', 'It costs too much.'], 0, '“A little big” significa un poco grande.'),
        build('Me llevaré este.', 'one.|take|I’ll|this', 'I’ll take this one.', 'Usa “I’ll take” para indicar lo que vas a comprar.'),
      ],
      phrases: [['Do you have this in a medium?', '¿Lo tienen en talla mediana?'], ['Can I try it on?', '¿Puedo probármelo?'], ['I’ll take this one.', 'Me llevaré este.']],
    },
    {
      id: 'directions', goal: 'daily', icon: 'map', title: 'Pregunta por una dirección',
      setting: 'Barrio · Conversación en la calle', description: 'Pide ayuda para llegar a la biblioteca e interpreta instrucciones breves.', focus: 'read',
      steps: [
        read('To the library: go straight for two blocks, then turn left.', '¿Qué haces después de dos cuadras?', ['Giras a la derecha', 'Cruzas la calle', 'Giras a la izquierda'], 2, '“Turn left” significa girar a la izquierda.'),
        dialogue('Persona en la calle', 'Hi! Are you looking for something?', '¿Cómo preguntas por la biblioteca?',
          ['Excuse me, where is the library?', 'I’ll see you at the library.', 'The library is closed today.'], 0, '“Excuse me” llama la atención de forma cortés.'),
        build('¿Está lejos de aquí?', 'from|it|here?|Is|far', 'Is it far from here?', '“Far from here” significa lejos de aquí.'),
        dialogue('Persona en la calle', 'It’s next to the park. You can’t miss it.', '¿Cómo agradeces la ayuda?',
          ['Thanks for your help.', 'Can you close the park?', 'I don’t live near the park.'], 0, '“Thanks for your help” agradece la ayuda recibida.'),
        build('¿Puedo ir caminando?', 'walk|I|there?|Can', 'Can I walk there?', '“Walk there” significa llegar caminando.'),
      ],
      phrases: [['Excuse me, where is the library?', 'Disculpa, ¿dónde está la biblioteca?'], ['Is it far from here?', '¿Está lejos de aquí?'], ['Thanks for your help.', 'Gracias por tu ayuda.']],
    },
  ];

  if (typeof module === 'object' && module.exports) module.exports = catalog;
  else root.lessonCatalog = catalog;
})(globalThis);
