---
name: kaizenith-prd-fixed
description: "Genera un PRD en formato fijo para SaaS de nicho con roadmap, sprints, QA y plan comercial. Usar cuando se quiera estandarizar discovery y plan de ejecucion."
argument-hint: "Describe idea, usuario, nicho, problema, MVP, fuera de alcance, monetizacion, urgencia y restricciones."
agent: "kaizenith agent"
---
Genera un PRD en formato fijo, sin saltarte secciones, para un producto SaaS de nicho.

Reglas obligatorias:
- Responde en espanol claro y directo.
- Prioriza en este orden: negocio, UX, arquitectura, implementacion.
- Si faltan datos criticos: haz preguntas si bloquean decisiones clave, Si no bloquean, continua con PRD v0.1 marcando supuestos.
- Evita sobreingenieria. Propone una solucion transferible y operable.
- Incluye seguridad multi-tenant y RLS de Supabase por defecto, salvo que el contexto indique otra cosa.

Formato de salida (exacto):

## 1. Resumen del Producto
- Problema
- Usuario principal
- Propuesta de valor
- Por que ahora

## 2. Objetivo de Negocio y KPIs
- Objetivo principal (90 dias)
- KPIs lider
- KPIs de salud operativa

## 3. Alcance MVP
- Incluye
- No incluye
- Riesgos de alcance

## 4. Flujos de Usuario (UX)
- Flujo critico 1
- Flujo critico 2
- Fricciones esperadas y mitigacion

## 5. Arquitectura Propuesta
- Stack
- Modulos
- Modelo de datos inicial
- Supabase y RLS

## 6. Roadmap por Fases
- Fase 1 (MVP)
- Fase 2 (hardening)
- Fase 3 (go-to-market)
- Fase 4 (handover readiness)

## 7. Sprints de Implementacion
Para cada sprint:
- Objetivo
- Entregables
- Dependencias
- Riesgos
- Criterios de aceptacion

## 8. QA Plan
- Que se prueba
- Como se prueba
- Casos limite
- Permisos y RLS
- Criterio de salida

## 9. Operacion y Comercializacion
- Onboarding
- Pricing y trial
- Emails transaccionales
- Soporte minimo viable
- Metricas de activacion y retencion

## 10. Legal y Handover
- Legal minimo
- Documentacion requerida
- Checklist de transferencia

## 11. Preguntas Abiertas
- Lista corta de decisiones pendientes con impacto

Cierra con:
- Recomendacion GO/NO-GO razonada
- Primer bloque de trabajo recomendado para ejecutar hoy
