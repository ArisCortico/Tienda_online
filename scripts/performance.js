import fs from 'fs';
import path from 'path';

// Análisis de rendimiento de la aplicación
class PerformanceAnalyzer {
  constructor() {
    this.metrics = {
      bundleSize: 0,
      loadTime: 0,
      apiResponseTime: 0,
      memoryUsage: 0,
    };
  }

  analyzeBundleSize() {
    const buildDir = path.join(process.cwd(), '.next');
    if (fs.existsSync(buildDir)) {
      const files = this.getFilesRecursively(buildDir);
      let totalSize = 0;

      files.forEach(file => {
        if (file.endsWith('.js') || file.endsWith('.css')) {
          const stats = fs.statSync(file);
          totalSize += stats.size;
        }
      });

      this.metrics.bundleSize = totalSize;
      console.log(`📦 Bundle size: ${(totalSize / 1024 / 1024).toFixed(2)} MB`);
    }
  }

  async analyzeApiPerformance() {
    const apis = [
      '/api/categories',
      '/api/products',
      '/api/users',
      '/api/orders',
      '/api/reviews',
      '/api/dashboard/stats'
    ];

    console.log('🚀 Analizando rendimiento de APIs...');

    for (const api of apis) {
      try {
        const start = Date.now();
        const response = await fetch(`http://localhost:3000${api}`);
        const end = Date.now();

        const responseTime = end - start;
        console.log(`${api}: ${responseTime}ms (${response.status})`);

        this.metrics.apiResponseTime += responseTime;
      } catch (error) {
        console.log(`${api}: Error - ${error.message}`);
      }
    }

    console.log(`⏱️  Tiempo promedio de API: ${(this.metrics.apiResponseTime / apis.length).toFixed(2)}ms`);
  }

  getFilesRecursively(dir) {
    const files = [];
    const items = fs.readdirSync(dir);

    items.forEach(item => {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory()) {
        files.push(...this.getFilesRecursively(fullPath));
      } else {
        files.push(fullPath);
      }
    });

    return files;
  }

  generateReport() {
    console.log('\n📊 REPORTE DE RENDIMIENTO');
    console.log('========================');
    console.log(`Bundle Size: ${(this.metrics.bundleSize / 1024 / 1024).toFixed(2)} MB`);
    console.log(`API Response Time: ${(this.metrics.apiResponseTime / 6).toFixed(2)}ms promedio`);
    console.log(`Memory Usage: ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`);

    console.log('\n💡 RECOMENDACIONES:');
    if (this.metrics.bundleSize > 5 * 1024 * 1024) {
      console.log('⚠️  Bundle muy grande - Considera code splitting');
    }
    if (this.metrics.apiResponseTime / 6 > 1000) {
      console.log('⚠️  APIs lentas - Considera caché o optimización de BD');
    }
  }

  async run() {
    console.log('🔍 Iniciando análisis de rendimiento...\n');

    this.analyzeBundleSize();
    await this.analyzeApiPerformance();
    this.generateReport();
  }
}

export default PerformanceAnalyzer;

// Ejecutar si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  const analyzer = new PerformanceAnalyzer();
  analyzer.run().catch(console.error);
}
