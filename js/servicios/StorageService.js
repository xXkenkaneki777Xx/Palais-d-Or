import { Prenda, PrendaNovia, PrendaQuinceanera } from "../modelo/Prenda.js";
import { Coleccion } from "../modelo/Coleccion.js";
import { Cliente } from "../modelo/Cliente.js";
import { Cita } from "../modelo/Cita.js";
import { Encargo } from "../modelo/Encargo.js";

const CLAVE_ESTADO = "palaisDor.estado.v1";

function reconstruirPrenda(raw) {
    if (raw.categoria === "Novia") return new PrendaNovia(raw);
    if (raw.categoria === "XV años") return new PrendaQuinceanera(raw);
    return new Prenda(raw);
}

function hidratarDatos(crudo) {
    const base = crudo && typeof crudo === "object" ? crudo : {};
    return {
        version: base.version || "1.0.0",
        colecciones: Array.isArray(base.colecciones) ? base.colecciones.map((c) => new Coleccion(c)) : [],
        prendas: Array.isArray(base.prendas) ? base.prendas.map(reconstruirPrenda) : [],
        clientes: Array.isArray(base.clientes) ? base.clientes.map((cl) => new Cliente(cl)) : [],
        citas: Array.isArray(base.citas) ? base.citas.map((ci) => new Cita(ci)) : [],
        cotizaciones: Array.isArray(base.cotizaciones) ? base.cotizaciones : [],
        encargos: Array.isArray(base.encargos) ? base.encargos.map((en) => new Encargo(en)) : []
    };
}

export class StorageService {
    async cargarEstadoInicial(rutaSemilla = "datos/semillas.json") {
        let guardado = null;
        try {
            const raw = localStorage.getItem(CLAVE_ESTADO);
            if (raw) {
                guardado = JSON.parse(raw);
            }
        } catch {
            // Si el JSON en localStorage está corrupto, se ignora y se carga la semilla
            guardado = null;
        }

        if (guardado && typeof guardado === "object") {
            return {
                datos: hidratarDatos(guardado),
                origen: "localStorage"
            };
        }

        const respuesta = await fetch(rutaSemilla);
        if (!respuesta.ok) {
            throw new Error(`No se pudo cargar la semilla JSON (${respuesta.status}).`);
        }
        const semilla = await respuesta.json();
        const datosHidratados = hidratarDatos(semilla);
        this.guardarEstado(datosHidratados);
        return {
            datos: datosHidratados,
            origen: "semilla-json"
        };
    }

    guardarEstado(datos) {
        try {
            const payload = {
                version: datos.version || "1.0.0",
                colecciones: (datos.colecciones || []).map((c) => (typeof c.aJSON === "function" ? c.aJSON() : c)),
                prendas: (datos.prendas || []).map((p) => (typeof p.aJSON === "function" ? p.aJSON() : p)),
                clientes: (datos.clientes || []).map((cl) => (typeof cl.aJSON === "function" ? cl.aJSON() : cl)),
                citas: (datos.citas || []).map((ci) => (typeof ci.aJSON === "function" ? ci.aJSON() : ci)),
                cotizaciones: datos.cotizaciones || [],
                encargos: (datos.encargos || []).map((en) => (typeof en.aJSON === "function" ? en.aJSON() : en))
            };
            localStorage.setItem(CLAVE_ESTADO, JSON.stringify(payload));
            return true;
        } catch {
            return false;
        }
    }

    async restablecerSemilla(rutaSemilla = "datos/semillas.json") {
        localStorage.removeItem(CLAVE_ESTADO);
        const respuesta = await fetch(rutaSemilla);
        if (!respuesta.ok) {
            throw new Error("Error al restablecer semilla desde el servidor.");
        }
        const semilla = await respuesta.json();
        const datosHidratados = hidratarDatos(semilla);
        this.guardarEstado(datosHidratados);
        return datosHidratados;
    }
}
