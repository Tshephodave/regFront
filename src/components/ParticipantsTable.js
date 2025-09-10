import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Stack,
  Typography,
  Avatar,
  Box,
} from "@mui/material";
import { saveAs } from "file-saver";
import {
  Document,
  Packer,
  Paragraph,
  Table as WordTable,
  TableRow as WordRow,
  TableCell as WordCell,
  WidthType,
  TextRun,
  ImageRun,
} from "docx";
import logo from "../assets/logo.png";

// Helper: Convert base64 string to Uint8Array for Word
const base64ToUint8Array = (base64) => {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};

// Convert logo (imported) to base64 for Word
const fetchImageAsBase64 = async (imagePath) => {
  const response = await fetch(imagePath);
  const blob = await response.blob();
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result.split(",")[1]);
    reader.readAsDataURL(blob);
  });
};

function ParticipantsTable() {
  const [participants, setParticipants] = useState([]);

  useEffect(() => {
    fetch("https://registration-918p.onrender.com/api/registers/participants/all")
      .then((res) => res.json())
      .then((data) => {
        const transformedData = data.map((p) => ({
          ...p,
          signature:
            typeof p.signature === "string" && p.signature.startsWith("data:image")
              ? p.signature
              : null,
        }));
        setParticipants(transformedData);
      })
      .catch((err) => console.error("Fetch error:", err));
  }, []);

  // Word export with logo + signature images  
  const exportToWord = async () => {
    if (!participants.length) return;

    // Convert logo to base64 → Uint8Array
    const logoBase64 = await fetchImageAsBase64(logo);
    const logoImage = new ImageRun({
      data: base64ToUint8Array(logoBase64),
      transformation: { width: 80, height: 80 },
    });

    const headers = ["Name", "ID Number", "SACE Number", "Post Level", "Contact", "Signature"];
    const tableRows = [
      new WordRow({
        children: headers.map(
          (key) =>
            new WordCell({
              width: { size: 20, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  children: [new TextRun({ text: key, bold: true })],
                }),
              ],
            })
        ),
      }),
      ...participants.map((p) => {
        const sigImage =
          p.signature && p.signature.startsWith("data:image")
            ? new ImageRun({
                data: base64ToUint8Array(p.signature.split(",")[1]),
                transformation: { width: 100, height: 40 },
              })
            : null;

        return new WordRow({
          children: [
            new WordCell({ children: [new Paragraph(p.name || "")] }),
            new WordCell({ children: [new Paragraph(p.idNumber || "")] }),
            new WordCell({ children: [new Paragraph(p.saceNumber || "")] }),
            new WordCell({ children: [new Paragraph(p.postLevel || "")] }),
            new WordCell({ children: [new Paragraph(p.contact || "")] }),
            new WordCell({
              children: [
                sigImage
                  ? new Paragraph({ children: [sigImage] })
                  : new Paragraph("No Signature"),
              ],
            }),
          ],
        });
      }),
    ];

    const doc = new Document({
      sections: [
        {
          children: [
            new Paragraph({ children: [logoImage], alignment: "center" }),
            new Paragraph({
              text: "Participants List",
              heading: "Heading1",
              spacing: { after: 300 },
              alignment: "center",
            }),
            new WordTable({ rows: tableRows }),
          ],
        },
      ],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, "participants.docx");
  };

  return (
    <div>
      {/* Logo + Title */}
      <Box sx={{ textAlign: "center", mb: 2 }}>
        <img
          src={logo}
          alt="Logo"
          style={{ width: 80, height: 80, marginBottom: 10 }}
        />
        <Typography variant="h5" gutterBottom>
          Participants List
        </Typography>
      </Box>

      {/* Word Export Button */}
      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <Button variant="contained" color="primary" onClick={exportToWord}>
          Export to Word
        </Button>
      </Stack>

      {/* Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead sx={{ backgroundColor: "grey.100" }}>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>ID Number</TableCell>
              <TableCell>SACE Number</TableCell>
              <TableCell>Post Level</TableCell>
              <TableCell>Contact</TableCell>
              <TableCell>Signature</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {participants.map((p, i) => (
              <TableRow key={i}>
                <TableCell>{p.name}</TableCell>
                <TableCell>{p.idNumber}</TableCell>
                <TableCell>{p.saceNumber || "-"}</TableCell>
                <TableCell>{p.postLevel || "-"}</TableCell>
                <TableCell>{p.contact || "-"}</TableCell>
                <TableCell>
                  {p.signature ? (
                    <Avatar
                      src={p.signature}
                      alt="Signature"
                      variant="square"
                      sx={{ width: 100, height: 40 }}
                    />
                  ) : (
                    "-"
                  )}
                </TableCell>
              </TableRow>
            ))}
            {!participants.length && (
              <TableRow>
                <TableCell colSpan={6} align="center">
                  No participants found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  );
}

export default ParticipantsTable;
