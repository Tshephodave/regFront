import React, { useState } from "react";
import {
  CssBaseline,
  Container,
  Typography,
  AppBar,
  Toolbar,
  Box,
  Tabs,
  Tab,
} from "@mui/material";
import RegisterForm from "./components/RegisterForm";
import ParticipantsTable from "./components/ParticipantsTable";

function App() {
  const [tab, setTab] = useState(0);

  const handleChange = (event, newValue) => {
    setTab(newValue);
  };

  return (
    <>
      <CssBaseline />
      <AppBar position="static">
        <Toolbar>
          <Typography
            variant="h6"
            sx={{ flexGrow: 1, textAlign: "center", fontWeight: 600 }}
          >
            Attendance Register
          </Typography>
        </Toolbar>

        {/* Tabs */}
        <Tabs
          value={tab}
          onChange={handleChange}
          centered
          textColor="inherit"
          indicatorColor="secondary"
        >
          <Tab label="Register Form" />
          <Tab label="Participants" />
        </Tabs>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        {tab === 0 && <RegisterForm />}
        {tab === 1 && <ParticipantsTable />}
      </Container>
    </>
  );
}

export default App;
