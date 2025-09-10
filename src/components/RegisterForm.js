import React, { useState, useRef, useEffect } from "react";
import logo from "../assets/logo.png";
import axios from "axios";
import {
  TextField,
  Button,
  Grid,
  Typography,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Box,
  Divider,
  Card,
  CardContent,
  Stack,
  Snackbar,
  Alert,
  TableContainer,
} from "@mui/material";
import { Add, Delete } from "@mui/icons-material";
import SignatureCanvas from "react-signature-canvas";

function RegisterForm() {
  const [form, setForm] = useState({
    providerName: "",
    providerNumber: "",
    activityName: "",
    date: "",
    venue: "",
    district: "",
    duration: "",
    pdPoints: "",
    contactPerson: "",
    contactNumber: "",
    email: "",
    participants: [],
  });

  const [participant, setParticipant] = useState({
    name: "",
    idNumber: "",
    saceNumber: "",
    postLevel: "",
    contact: "",
    signature: "",
  });

  const [errors, setErrors] = useState({});
  const [alert, setAlert] = useState({ open: false, severity: "success", message: "" });
  const sigCanvas = useRef();
  const [sigWidth, setSigWidth] = useState(500);

  useEffect(() => {
    const handleResize = () => setSigWidth(Math.min(500, window.innerWidth - 40));
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const validateField = (name, value) => {
    let message = "";
    if (name === "email" && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) message = "Enter a valid email address";
    }
    if (name === "contactNumber" && value) {
      if (!/^\d{10}$/.test(value)) message = "Contact number must be 10 digits";
    }
    if (name === "idNumber" && value) {
      if (!/^\d{3,}$/.test(value)) message = "ID number must be at least 3 digits";
    }
    return message;
  };

  const validateForm = () => {
    const requiredFields = [
      "providerName",
      "providerNumber",
      "activityName",
      "date",
      "venue",
      "district",
      "duration",
      "pdPoints",
      "contactPerson",
      "contactNumber",
      "email",
    ];

    let newErrors = {};
    requiredFields.forEach((field) => {
      if (!form[field] || form[field].trim() === "") newErrors[field] = "This field is required";
    });

    if (form.participants.length === 0) newErrors.participants = "Please add at least one participant";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setErrors({ ...errors, [name]: validateField(name, value) });
  };

  const handleParticipantChange = (e) => {
    const { name, value } = e.target;
    setParticipant({ ...participant, [name]: value });
    setErrors({ ...errors, [name]: validateField(name, value) });
  };

  const addParticipant = () => {
    if (!participant.name || !participant.idNumber) {
      setAlert({ open: true, severity: "error", message: "Participant must have a Name and ID Number" });
      return;
    }
    if (errors.idNumber || errors.contact) {
      setAlert({ open: true, severity: "error", message: "Fix participant errors before adding" });
      return;
    }

    let signature = "";
    if (sigCanvas.current && !sigCanvas.current.isEmpty()) {
      signature = sigCanvas.current.getCanvas().toDataURL("image/png");
    }

    setForm({ ...form, participants: [...form.participants, { ...participant, signature }] });

    setParticipant({ name: "", idNumber: "", saceNumber: "", postLevel: "", contact: "", signature: "" });
    sigCanvas.current.clear();
  };

  const removeParticipant = (index) => {
    const updated = form.participants.filter((_, i) => i !== index);
    setForm({ ...form, participants: updated });
  };

  const saveRegister = async () => {
    if (!validateForm()) {
      setAlert({ open: true, severity: "error", message: "Please fill in all required fields before saving" });
      return;
    }

    try {
      await axios.post("https://registration-918p.onrender.com/api/registers", form);
      setAlert({ open: true, severity: "success", message: "Register saved successfully!" });
      setForm({
        providerName: "",
        providerNumber: "",
        activityName: "",
        date: "",
        venue: "",
        district: "",
        duration: "",
        pdPoints: "",
        contactPerson: "",
        contactNumber: "",
        email: "",
        participants: [],
      });
    } catch (err) {
      console.error(err);
      setAlert({ open: true, severity: "error", message: "Failed to save register" });
    }
  };

  return (
    <Box sx={{ maxWidth: 1000, mx: "auto", my: 5, p: 3 }}>
      {/* Logo + Title */}
      <Box sx={{ textAlign: "center", mb: 4 }}>
        <img src={logo} alt="Logo" style={{ width: 150, height: 150, marginBottom: 10 }} />
        <Typography variant="h4" sx={{ fontWeight: "bold", color: "primary.main" }}>
         PROFESSIONAL DEVELOPMENT ATTENDANCE REGISTER
        </Typography>
        <Divider sx={{ mt: 2, mb: 3 }} />
      </Box>

      {/* Event Details */}
      <Card sx={{ mb: 4, boxShadow: 4, borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Event Details
          </Typography>
          <Divider sx={{ mb: 3 }} />
          <Grid container spacing={2}>
            {[
              { label: "Provider Name", name: "providerName" },
              { label: "Provider Number", name: "providerNumber" },
              { label: "Activity Name", name: "activityName" },
              { label: "Date", name: "date", type: "date" },
              { label: "Venue", name: "venue" },
              { label: "District", name: "district" },
              { label: "Duration", name: "duration" },
              { label: "PD Points", name: "pdPoints" },
              { label: "Contact Person", name: "contactPerson" },
              { label: "Contact Number", name: "contactNumber" },
              { label: "Email", name: "email" },
            ].map((field, i) => (
              <Grid item xs={12} sm={6} key={i}>
                <TextField
                  type={field.type || "text"}
                  label={field.label}
                  name={field.name}
                  value={form[field.name]}
                  onChange={handleChange}
                  error={!!errors[field.name]}
                  helperText={errors[field.name]}
                  InputLabelProps={field.type === "date" ? { shrink: true } : {}}
                  fullWidth
                />
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Participant Section */}
      <Card sx={{ mb: 4, boxShadow: 4, borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
            Add Participant
          </Typography>
          <Divider sx={{ mb: 3 }} />
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField label="Name" name="name" value={participant.name} onChange={handleParticipantChange} fullWidth />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="ID Number"
                name="idNumber"
                value={participant.idNumber}
                onChange={handleParticipantChange}
                error={!!errors.idNumber}
                helperText={errors.idNumber}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="SACE Number" name="saceNumber" value={participant.saceNumber} onChange={handleParticipantChange} fullWidth />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Post Level" name="postLevel" value={participant.postLevel} onChange={handleParticipantChange} fullWidth />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                label="Contact"
                name="contact"
                value={participant.contact}
                onChange={handleParticipantChange}
                error={!!errors.contact}
                helperText={errors.contact}
                fullWidth
              />
            </Grid>

            {/* Signature Pad */}
            <Grid item xs={12}>
              <Typography variant="body1" sx={{ mb: 1 }}>Signature:</Typography>
              <Box sx={{ width: "100%", maxWidth: 500, border: "1px solid #ccc", borderRadius: "8px" }}>
                <SignatureCanvas
                  ref={sigCanvas}
                  penColor="black"
                  canvasProps={{ width: sigWidth, height: 150, style: { width: "100%", height: "150px", borderRadius: "8px" } }}
                />
              </Box>
              <Button onClick={() => sigCanvas.current.clear()} size="small" sx={{ mt: 1 }}>
                Clear Signature
              </Button>
            </Grid>
          </Grid>

          <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
            <Button variant="contained" color="primary" startIcon={<Add />} onClick={addParticipant}>
              Add Participant
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Attendance Register */}
      <Card sx={{ mb: 4, boxShadow: 4, borderRadius: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, textAlign: "center" }}>
            Attendance Register
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <Box sx={{ overflowX: "auto" }}>
            <TableContainer component={Paper} sx={{ minWidth: 650 }}>
              <Table stickyHeader>
                <TableHead sx={{ backgroundColor: "grey.100" }}>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>ID Number</TableCell>
                    <TableCell>SACE Number</TableCell>
                    <TableCell>Post Level</TableCell>
                    <TableCell>Contact</TableCell>
                    <TableCell>Signature</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {form.participants.map((p, i) => (
                    <TableRow key={i} hover>
                      <TableCell>{p.name}</TableCell>
                      <TableCell>{p.idNumber}</TableCell>
                      <TableCell>{p.saceNumber}</TableCell>
                      <TableCell>{p.postLevel}</TableCell>
                      <TableCell>{p.contact}</TableCell>
                      <TableCell>
                        {p.signature ? <img src={p.signature} alt="signature" style={{ maxWidth: "100px", height: "auto" }} /> : "—"}
                      </TableCell>
                      <TableCell align="center">
                        <Button color="error" size="small" startIcon={<Delete />} onClick={() => removeParticipant(i)} sx={{ minWidth: "auto", px: 1 }}>
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {form.participants.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} align="center">No participants added yet</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>

          {errors.participants && <Typography color="error" sx={{ textAlign: "center", mt: 2 }}>{errors.participants}</Typography>}
        </CardContent>
      </Card>

      {/* Actions */}
      <Stack direction="row" spacing={2} justifyContent="flex-end">
        <Button variant="outlined" color="secondary" onClick={() => window.location.reload()}>Reset</Button>
        <Button variant="contained" color="primary" onClick={saveRegister}>Save Register</Button>
      </Stack>

      {/* Snackbar */}
      <Snackbar open={alert.open} autoHideDuration={4000} onClose={() => setAlert({ ...alert, open: false })}>
        <Alert severity={alert.severity}>{alert.message}</Alert>
      </Snackbar>
    </Box>
  );
}

export default RegisterForm;
