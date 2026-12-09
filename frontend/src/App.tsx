import { useState } from 'react'
import { Container, Box } from "@mui/material";
import { Header } from '@/components/Header';
import { RoomsTable } from '@/components/RoomsTable';
import { BookingsPage } from '@/pages/BookingsPage';
import { SettingsPage } from '@/pages/SettingsPage';

import './App.css'

function App() {
  const [active, setActive] = useState("catalog");
  // Аудитория, с которой пользователь пришёл из каталога по кнопке «Забронировать»
  const [bookRoomId, setBookRoomId] = useState<string | undefined>();

  const navigate = (id: string) => {
    setBookRoomId(undefined);
    setActive(id);
  };

  return (
    <>
      <Header
        activeNavId={active}
        onNavigate={navigate}
        onBellClick={() => console.log("bell")}
      />
      <Container maxWidth="lg">
        <Box sx={{ my: 2 }}>
          {active === "catalog" && (
            <RoomsTable
              onBook={(room) => {
                setBookRoomId(room.id);
                setActive("bookings");
              }}
            />
          )}
          {active === "bookings" && <BookingsPage initialRoomId={bookRoomId} />}
          {active === "settings" && <SettingsPage />}
        </Box>
      </Container>
    </>
  );
}

export default App;