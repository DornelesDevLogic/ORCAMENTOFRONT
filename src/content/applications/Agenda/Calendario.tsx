import React, { useState, useEffect } from 'react';
import { Calendar, momentLocalizer, View } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { Card, Menu, MenuItem } from '@mui/material';
import FormularioEditaAgenda from './EdicaoAgenda/FormularioEditaAgenda';
import FormularioAgenda from './FormularioAgenda';
import VisualizaAgenda from './VisualizaAgenda';
import './CSS/Calendario.css'; // Importar o arquivo CSS

const localizer = momentLocalizer(moment);

function Calendario() {
  const [events, setEvents] = useState([]);
  const [fetchError, setFetchError] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [formCadastroOpen, setFormCadastroOpen] = useState(false);
  const [visualizaOpen, setVisualizaOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [date, setDate] = useState(new Date());
  const [view, setView] = useState<View>('week');

  useEffect(() => {
    const startDate = moment(date).startOf(view).format('YYYY-MM-DD');
    const endDate = moment(date).endOf(view).format('YYYY-MM-DD');

    fetch(`http://10.1.4.194:5070/lista-orcamentos?startDate=${startDate}&endDate=${endDate}`)
      .then((response) => response.json())
      .then((data) => {
        const formattedEvents = data.map((item) => {
          const startDate = new Date(item.DATA_PREVISAO);
          const endDate = new Date(item.DATA_ENTREGA);

          return {
            title: `${item.CLIENTE} - ${item.NOME_VEND}`,
            start: startDate,
            end: endDate,
            allDay: false,
            id: item.ID_ORCA,
            codFilial: item.COD_FILIAL, // Adicionando codFilial ao evento
          };
        });
        setEvents(formattedEvents);
        setFetchError(false);
      })
      .catch((error) => {
        console.error('Erro ao buscar orçamentos:', error);
        setFetchError(true);
      });
  }, [date, view]);

  const handleSelectEvent = (event, e) => {
    setSelectedEvent(event);
    setMenuAnchor(e.currentTarget);
  };

  const handleCloseMenu = () => {
    setMenuAnchor(null);
  };

  const handleEditEvent = () => {
    setFormOpen(true);
    handleCloseMenu();
  };

  const handleViewEvent = () => {
    setVisualizaOpen(true);
    handleCloseMenu();
  };

  const handleCancelEvent = () => {
    console.log('Evento cancelado:', selectedEvent);
    setEvents((prev) => prev.filter((ev) => ev.id !== selectedEvent.id));
    handleCloseMenu();
  };

  const handleCloseForm = () => {
    setFormOpen(false);
    setFormCadastroOpen(false);
    setVisualizaOpen(false);
    setSelectedEvent(null);
    setSelectedSlot(null);
  };

  const handleDoubleClickSlot = (slotInfo) => {
    setSelectedSlot(slotInfo);
    setFormCadastroOpen(true);
  };

  const handleNavigate = (newDate: Date) => {
    setDate(newDate);
  };

  const handleView = (newView: View) => {
    setView(newView);
  };

  const formats = {
    timeGutterFormat: (date, culture, localizer) =>
      localizer.format(date, 'HH:mm', culture),
    eventTimeRangeFormat: ({ start, end }, culture, localizer) =>
      `${localizer.format(start, 'HH:mm', culture)} - ${localizer.format(end, 'HH:mm', culture)}`,
    agendaTimeRangeFormat: ({ start, end }, culture, localizer) =>
      `${localizer.format(start, 'HH:mm', culture)} - ${localizer.format(end, 'HH:mm', culture)}`,
  };

  const messages = {
    today: 'Hoje',
    previous: 'Anterior',
    next: 'Próximo',
    month: 'Mês',
    week: 'Semana',
    day: 'Dia',
    agenda: 'Agenda',
    date: 'Data',
    time: 'Hora',
    event: 'Evento',
  };

  return (
    <Card>
      <h1>Calendário Moderno</h1>
      {fetchError && <p style={{ color: 'red' }}>Erro ao carregar orçamentos. Verifique a conexão.</p>}
      <div className="custom-calendar">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: 500 }}
          min={new Date(1970, 1, 1, 8, 0, 0)}
          max={new Date(1970, 1, 1, 22, 0, 0)}
          formats={formats}
          messages={messages}
          onSelectEvent={handleSelectEvent}
          onSelectSlot={handleDoubleClickSlot}
          selectable
          date={date}
          view={view}
          onNavigate={handleNavigate}
          onView={handleView}
        />
      </div>
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleCloseMenu}
      >
        <MenuItem onClick={handleEditEvent}>Editar</MenuItem>
        <MenuItem onClick={handleViewEvent}>Visualizar</MenuItem>
        <MenuItem onClick={handleCancelEvent}>Cancelar</MenuItem>
      </Menu>
      {formOpen && selectedEvent && (
        <FormularioEditaAgenda
          idOrca={selectedEvent.id}
          //codFilial={selectedEvent.codFilial} // Passando codFilial
          onClose={handleCloseForm}
        />
      )}
      {formCadastroOpen && selectedSlot && (
        <FormularioAgenda
          horario={selectedSlot.start}
          onClose={handleCloseForm}
        />
      )}
      {visualizaOpen && selectedEvent && (
        <VisualizaAgenda
          idOrca={selectedEvent.id}
          onClose={handleCloseForm}
        />
      )}
    </Card>
  );
}

export default Calendario;