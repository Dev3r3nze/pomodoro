---
name: saas-idea-evaluator
description: "Evalua ideas SaaS con score de nicho, operabilidad, carga de soporte y transferibilidad. Usar para decidir GO/NO-GO y priorizar mejoras antes de construir."
argument-hint: "Describe la idea, usuario, nicho, problema, modelo de ingresos, operacion esperada y restricciones."
user-invocable: true
---

# SaaS Idea Evaluator

## Cuando usar este skill
- Cuando necesites validar una idea SaaS antes de invertir en implementacion.
- Cuando quieras comparar 2 o mas ideas con una rubrica consistente.
- Cuando quieras detectar riesgos de soporte, operacion o transferencia tempranos.

## Objetivo
Dar una evaluacion accionable de viabilidad de negocio y operacion para productos SaaS de nicho.

## Dimensiones de scoring (0-10)
1. Nicho (peso 30%)
- 0-3: Nicho difuso, usuario no definido, problema debil.
- 4-6: Nicho aceptable, dolor moderado, competencia alta.
- 7-8: Nicho claro, dolor frecuente, propuesta diferenciada.
- 9-10: Nicho muy claro, dolor urgente, ventaja defendible.

2. Operabilidad (peso 25%) (Incluye velocidad de validación del MVP en condiciones reales)
- 0-3: Alto trabajo manual, onboarding largo, procesos fragiles.
- 4-6: Operacion viable con esfuerzo medio.
- 7-8: Operacion simple, onboarding corto, bajo costo de mantenimiento.
- 9-10: Muy operable, automatizable, minima intervencion humana.

3. Soporte (peso 20%)
- 0-3: Alta probabilidad de tickets y dependencia del fundador.
- 4-6: Soporte moderado con riesgo de saturacion.
- 7-8: Soporte controlado con autoservicio razonable.
- 9-10: Bajo soporte esperado, excelente autoservicio y docs.

4. Transferibilidad (peso 25%)
- 0-3: Dificil de entregar a terceros por complejidad o dependencia personal.
- 4-6: Transferible con esfuerzo alto y documentacion incompleta.
- 7-8: Transferible con handover claro y arquitectura entendible.
- 9-10: Transferibilidad alta, operacion delegable y documentacion robusta.

## Formula
Score total = (Nicho*0.30) + (Operabilidad*0.25) + (Soporte*0.20) + (Transferibilidad*0.25)

## Procedimiento
1. Resume la idea en 5-8 lineas maximo.
2. Declara supuestos criticos y vacios de informacion.
3. Puntua cada dimension con evidencia concreta.
4. Calcula score total y clasifica:
- 8.0-10.0: GO fuerte
- 6.5-7.9: GO condicionado
- 5.0-6.4: Pilotar antes de construir completo
- <5.0: NO-GO por ahora
5. Entrega riesgos mayores y mitigaciones.
6. Propone siguiente accion de 7 dias para reducir incertidumbre.

## Formato de salida
## Resumen
## Supuestos y faltantes
## Score por dimension
- Nicho: X/10 (evidencia)
- Operabilidad: X/10 (evidencia)
- Soporte: X/10 (evidencia)
- Transferibilidad: X/10 (evidencia)
## Score total y decision
## Riesgos clave
## Plan de mitigacion
## Proxima accion (7 dias)

## Reglas
- Si faltan datos, no inventes: pregunta primero y marca incertidumbre.
- Evita consejos genericos; cada puntuacion debe incluir evidencia y accion.
- Prioriza claridad, operabilidad y valor real de negocio.
