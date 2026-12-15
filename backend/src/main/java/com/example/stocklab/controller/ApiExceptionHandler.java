package com.example.stocklab.controller;

import com.example.stocklab.service.NeveljavniPodatkiException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestControllerAdvice
public class ApiExceptionHandler {

    /** 400 z napakami po poljih: {"message": "...", "napake": {"kapital": "..."}} */
    @ExceptionHandler(NeveljavniPodatkiException.class)
    public ResponseEntity<Map<String, Object>> neveljavniPodatki(NeveljavniPodatkiException e) {
        return ResponseEntity.badRequest().body(Map.of(
                "message", e.getMessage(),
                "napake", e.getNapake()));
    }

    /** Napake servisov (npr. 400 "OpenRouter ključa ni sprejel") v enaki obliki: {"message": "..."} */
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> statusNapaka(ResponseStatusException e) {
        String razlog = e.getReason() != null ? e.getReason() : e.getStatusCode().toString();
        return ResponseEntity.status(e.getStatusCode()).body(Map.of("message", razlog));
    }
}
