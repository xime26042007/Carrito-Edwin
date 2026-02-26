# Investigación Técnica: Cobertura de Código en JavaScript

Documento de investigación y respuestas a preguntas técnicas sobre cómo se mide, configura y mantiene la cobertura de código en proyectos JavaScript.

---

## Cómo se mide la cobertura en JavaScript?

### Concepto General
La **cobertura de código** es una métrica que mide cuántas líneas, funciones, ramas y declaraciones de tu código son ejecutadas durante las pruebas unitarias.

### Proceso de Medición
1. **Instrumentación**: La herramienta añade código especial para rastrear qué se ejecuta
2. **Ejecución**: Se corren las pruebas unitarias
3. **Análisis**: Se recopilan estadísticas de qué fue ejecutado
4. **Reporte**: Se genera un informe con porcentajes y detalles

### Ejemplo
```javascript

function saludar(nombre) {
    if (nombre) {
        return `Hola, ${nombre}!`;
    } else {
        return "Hola, desconocido!";
    }
}


test('saludar con nombre', () => {
    expect(saludar('Juan')).toBe('Hola, Juan!');
});

## ¿Qué herramientas permiten medir cobertura en JavaScript?

### 1. **Jest** (Recomendado - Usado en este proyecto)
```bash
npm install --save-dev jest
npm test -- --coverage
```
**Ventajas:**
- Todo en uno (test runner + cobertura)
- Configuración mínima
- Excelente documentación
- Muy usado en la comunidad
- Genera reportes HTML lindos
- Sin dependencias externas

**Reportes:**
```
COVERAGE SUMMARY
├── Statements   95%
├── Branches     90%
├── Functions    100%
└── Lines        95%
```

### 2. **Istanbul (nyc)**
```bash
npm install --save-dev nyc mocha
nyc mocha
```
**Ventajas:**
- Independiente del test runner
- Funciona con Mocha, Jasmine, que, etc.
- Muy configurable

### 3. **Karma + Istanbul**
```bash
npm install --save-dev karma karma-istanbul
```
**Ventajas:**
- Para testing en navegadores
- Integración con CI/CD

### 4. **SonarQube**
```bash
npm install --save-dev sonarqube-scanner
```
**Ventajas:**
- Análisis completo de calidad
- Detecta vulnerabilidades
- Análisis de código duplicado
- Dashboard web

### 5. **Code Climate**
- Plataforma online
- Integración con GitHub/GitLab
- Análisis y reportes automáticos

### Comparación de Herramientas

## ¿Cómo se configuran los umbrales mínimos?

### Configuración en Jest

#### Opción 1: jest.config.js
```javascript
module.exports = {
    collectCoverage: true,
    collectCoverageFrom: [
        'js/**/*.js',          
        '!js/**/*.test.js',    
        '!js/vendor/**'        
    ],
    coverageThreshold: {
        global: {
            branches: 80,       
            functions: 90,      
            lines: 90,          
            statements: 90      
        },
        './js/app.js': {
            branches: 100,
            functions: 100,
            lines: 100
        }
    }
};
```

#### Opción 2: package.json
```json
{
  "jest": {
    "coverageThreshold": {
      "global": {
        "branches": 80,
        "functions": 90,
        "lines": 90,
        "statements": 90
      }
    }
  }
}
```

### Ejecutar con Umbrales
```bash
npm test

npm test -- --coverage
open coverage/lcov-report/index.html
```

### Ejemplo de Configuración Escalonada
```javascript
module.exports = {
    coverageThreshold: {
        global: {
            branches: 70,     
            functions: 75,
            lines: 80,
            statements: 80
        },
        './js/core/': {
            branches: 90,
            functions: 95,
            lines: 95,
            statements: 95
        },
        './js/utils/': {
            branches: 60,
            functions: 70,
            lines: 75,
            statements: 75
        }
    }
};
```

---

##  ¿Qué significa cada tipo de cobertura?

### 1. **Functions (Cobertura de Funciones)**
**Definición:** Porcentaje de funciones que fueron llamadas al menos una vez durante las pruebas.

```javascript

const suma = (a, b) => a + b;
const resta = (a, b) => a - b;
const multiplica = (a, b) => a * b;

// Test - solo prueba suma
test('suma', () => {
    expect(suma(2, 3)).toBe(5);
});


**Cómo mejorar:**
```javascript
test('todas las operaciones', () => {
    expect(suma(2, 3)).toBe(5);
    expect(resta(5, 3)).toBe(2);
    expect(multiplica(3, 4)).toBe(12);
});
// Ahora: 100%
```

---

### 2. **Lines (Cobertura de Líneas)**
**Definición:** Porcentaje de líneas de código que fueron ejecutadas.

```javascript

function procesarUsuario(usuario) {                    
    if (!usuario) {                                   
        console.log('Usuario vacío');                
        return null;                                
    }
    return usuario.nombre;                           
}


test('procesar usuario válido', () => {
    expect(procesarUsuario({nombre: 'Juan'})).toBe('Juan');
});


```

**Cómo mejorar:**
```javascript
test('todos los casos', () => {
    // Caso feliz
    expect(procesarUsuario({nombre: 'Juan'})).toBe('Juan');
    // Caso error
    expect(procesarUsuario(null)).toBeNull();
});
// Ahora: 100%
```

---

### 3. **Statements (Cobertura de Declaraciones)**
**Definición:** Porcentaje de instrucciones/declaraciones ejecutadas.

Similar a **Lines** pero cuenta declaraciones, no líneas físicas.

```javascript
// Una línea puede tener múltiples statements
const x = 1, y = 2, z = 3;  // 3 statements en 1 línea

// Un statement puede ocupar varias líneas
if (condition) {            // 1 statement
    doSomething();
    doOtherThing();
}
```

**Ejemplo:**
```javascript
function validar(edad) {
    if (edad < 0) {              // Statement 1
        throw new Error('Negativo');
    }
    if (edad > 150) {            // Statement 2 (nunca ejecutado)
        throw new Error('Muy viejo');
    }
    return true;                 // Statement 3
}

test('validación básica', () => {
    expect(validar(25)).toBe(true);
});

// Statements: 2/3 = 66%
```

---

### 4. **Branches (Cobertura de Ramas)**
**Definición:** Porcentaje de diferentes caminos/condiciones que fueron probados.

Es la métrica más exigente porque prueba **TODOS los caminos** del código.

```javascript
function clasificarEdad(edad) {
    // Rama 1: else if
    if (edad < 13) {              
        return 'Niño';
    }
    // Rama 2: else if
    else if (edad < 18) {         
        return 'Adolescente';
    }
    // Rama 3: else if
    else if (edad < 65) {         
        return 'Adulto';
    }
    // Rama 4: else
    else {                         
        return 'Mayor';
    }
}

// Test incompleto - solo prueba 2 ramas
test('clasificar edad', () => {
    expect(clasificarEdad(10)).toBe('Niño');
    expect(clasificarEdad(20)).toBe('Adulto');
});

// Branches: 2/4 = 50%
```

**Cómo mejorar - Probar TODAS las ramas:**
```javascript
test('clasificar todas las edades', () => {
    expect(clasificarEdad(10)).toBe('Niño');        // Rama 1
    expect(clasificarEdad(15)).toBe('Adolescente');  // Rama 2
    expect(clasificarEdad(30)).toBe('Adulto');       // Rama 3
    expect(clasificarEdad(70)).toBe('Mayor');        // Rama 4
});


```

---

-

## 🎯 Umbrales Recomendados por Tipo de Proyecto

### Proyecto Pequeño/Startup (Flexible)
```javascript
{
    global: {
        branches: 50,
        functions: 60,
        lines: 60,
        statements: 60
    }
}
```

### Proyecto Mediano (Balanceado)
```javascript
{
    global: {
        branches: 75,
        functions: 80,
        lines: 80,
        statements: 80
    }
}
```

### Proyecto Crítico/Enterprise (Estricto)
```javascript
{
    global: {
        branches: 90,
        functions: 95,
        lines: 95,
        statements: 95
    }
}
```

### Este Proyecto (SENA - Educativo)
```javascript
{
    global: {
        branches: 80,
        functions: 90,
        lines: 90,
        statements: 90
    }
}
```

---

## 💡 Mejores Prácticas para Cobertura

### 1. **No Obsesionarse con el Porcentaje**
```javascript

test('objeto vacío', () => {
    const obj = {};
    expect(Object.keys(obj)).toEqual([]);
});

test('usuario nuevo tiene propiedades vacías', () => {
    const usuario = crearUsuarioVacio();
    expect(usuario.nombre).toBe('');
    expect(usuario.edad).toBeUndefined();
});
```

### 2. **Priorizar Cobertura de Lógica Crítica**
```javascript

```

### 3. **Usar Reportes HTML**
```bash
npm test -- --coverage
open coverage/lcov-report/index.html
```

### 4. **Automatizar con CI/CD**
```yaml
# .github/workflows/test.yml
- name: Run tests with coverage
  run: npm run test:coverage
  
- name: Check coverage threshold
  run: npm test -- --coverage --collectCoverageFrom="js/**/*.js"
```

### 5. **Enfocarse en Ramas**
Las branches son las más difíciles de cubrir pero también las más importantes.

---

## 🚀 En Este Proyecto

### Configuración Utilizada
```javascript
// jest.config.js
{
    branches: 80,      // Mínimo 80%
    functions: 90,     // Mínimo 90%
    lines: 90,         // Mínimo 90%
    statements: 90     // Mínimo 90%
}
```

### Cómo Ejecutar
```bash
# Instalar Jest
npm install

# Ejecutar todas las pruebas
npm test

# Ver cobertura en modo watch
npm run test:watch

# Generar reporte de cobertura
npm run test:coverage
```

### Resultado Esperado
```
PASS  test/app.test.js
  ✓ 50+ tests pasando

COVERAGE SUMMARY
├── Functions   100%  ✅
├── Lines       95%   ✅
├── Statements  95%   ✅
└── Branches    90%   ✅
```

---

## 📚 Referencias

- [Jest Documentation](https://jestjs.io/docs/coverage)
- [Istanbul Coverage Documentation](https://istanbul.js.org/)
- [Code Coverage Best Practices](https://martinfowler.com/bliki/TestCoverage.html)
- [MDN - Test-driven Development](https://developer.mozilla.org/en-US/docs/Learn/Tools_and_testing/Testing)

---

**Documento finalizado:** 26 de febrero 2026
**Propósito:** Educativo - SENA Comercio y Turismo
