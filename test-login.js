require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcryptjs = require('bcryptjs');

const prisma = new PrismaClient();

async function testLogin() {
  try {
    const testEmail = 'diretoria.medica@grupohospitalcasa.com.br';
    const testPassword = '12345';
    
    console.log('\n🧪 Teste de Login - Simulando o fluxo de autenticação\n');
    console.log('📧 Email:', testEmail);
    console.log('🔑 Senha:', testPassword);
    console.log('\n' + '='.repeat(60) + '\n');
    
    // Passo 1: Buscar usuário
    console.log('PASSO 1: Buscando usuário no banco de dados...');
    const user = await prisma.user.findUnique({
      where: { email: testEmail }
    });
    
    if (!user) {
      console.log('❌ FALHOU: Usuário não encontrado!\n');
      return;
    }
    
    console.log('✅ Usuário encontrado!');
    console.log('   - ID:', user.id);
    console.log('   - Email:', user.email);
    console.log('   - Nome:', user.name);
    console.log('   - Role:', user.role);
    console.log('   - Hash:', user.password.substring(0, 30) + '...');
    console.log('   - Tamanho do hash:', user.password.length);
    
    // Passo 2: Verificar senha
    console.log('\nPASSO 2: Verificando senha...');
    console.log('   - Senha digitada:', testPassword);
    console.log('   - Tipo da senha:', typeof testPassword);
    console.log('   - Comprimento:', testPassword.length);
    
    const isValid = await bcryptjs.compare(testPassword, user.password);
    
    console.log('\n🔐 Resultado da comparação:', isValid ? '✅ VÁLIDA' : '❌ INVÁLIDA');
    
    if (isValid) {
      console.log('\n✅ LOGIN BEM-SUCEDIDO!\n');
      console.log('O usuário deveria conseguir fazer login com estas credenciais.\n');
    } else {
      console.log('\n❌ LOGIN FALHOU!\n');
      console.log('A senha não corresponde ao hash armazenado.\n');
      
      // Tentar regenerar o hash
      console.log('🔧 Tentando regenerar o hash...');
      const newHash = await bcryptjs.hash(testPassword, 12);
      console.log('   Novo hash:', newHash.substring(0, 30) + '...');
      
      // Testar o novo hash
      const newHashValid = await bcryptjs.compare(testPassword, newHash);
      console.log('   Novo hash válido?', newHashValid ? '✅ SIM' : '❌ NÃO');
    }
    
  } catch (error) {
    console.error('\n❌ ERRO:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testLogin();
