package com.example.stocklab.repository;

import com.example.stocklab.model.Status;
import com.example.stocklab.model.Zagon;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ZagonRepository extends JpaRepository<Zagon, Long> {
    List<Zagon> findByEksperimentIdOrderById(Long eksperimentId);

    /** Spec 004: zagoni vseh eksperimentov uporabnika z danim statusom, z modelom in eksperimentom v isti poizvedbi. */
    @EntityGraph(attributePaths = {"model", "eksperiment"})
    List<Zagon> findByEksperimentUporabnikIdAndStatus(UUID uporabnikId, Status status);
}
