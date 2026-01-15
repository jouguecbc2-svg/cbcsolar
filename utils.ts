
import { Project, ProjectStatus } from './types';
import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

const parseNum = (val: string | number) => {
  if (typeof val === 'number') return val;
  return parseFloat(String(val).replace(/[^\d,.-]/g, '').replace(',', '.')) || 0;
};

export const exportToTxt = (project: Project) => {
  const content = `
FICHA DO PROJETO SOLAR - SOLAR MANAGER PRO
---------------------------------------
DADOS DO CLIENTE
CLIENTE: ${project.cliente}
TELEFONE: ${project.telefone}
LOCAL: ${project.local}
VENDEDOR: ${project.vendedor}

ESPECIFICAÇÕES TÉCNICAS
KWP: ${project.kwp}
PLACAS: ${project.placas}
INVERSOR: ${project.inversor}
MONITORAMENTO (APP): ${project.app}

DADOS FINANCEIROS
VALOR: ${project.valor}
FORMA DE PG: ${project.formaPg}
CONTRATO: ${project.contrato}
DATA CONTRATO: ${project.dataContrato}

CRONOGRAMA E STATUS
STATUS ATUAL: ${project.status}
EQUIPE: ${project.equipe}
LIM. DE OBRA: ${project.limiteObra}
DT DE OBRA: ${project.dataObra}
CONCLUSÃO: ${project.conclusao}
---------------------------------------
ENTR. PROJETO: ${project.entregaProjeto}
SOLIC. VISTORIA: ${project.solicitacaoVistoria}
HOMOLOGAÇÃO: ${project.homolog}

NOTAS ADICIONAIS:
${project.informacao || 'Sem observações.'}
  `.trim();

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Ficha_${project.cliente.replace(/\s+/g, '_')}.txt`;
  link.click();
  URL.revokeObjectURL(url);
};

export const exportToExcel = (projects: Project[]) => {
  const worksheet = XLSX.utils.json_to_sheet(projects.map(p => ({
    'STATUS': p.status,
    'CLIENTE': p.cliente,
    'VENDEDOR': p.vendedor,
    'KWP': p.kwp,
    'PLACAS': p.placas,
    'INVERSOR': p.inversor,
    'FORMA DE PG': p.formaPg,
    'VALOR': p.valor,
    'TELEFONE': p.telefone,
    'LOCAL': p.local,
    'CONTRATO': p.contrato,
    'DATA CONTRATO': p.dataContrato,
    'LIM. DE OBRA': p.limiteObra,
    'CHEG PLACAS': p.chegadaPlacas,
    'DT DE OBRA': p.dataObra,
    'CONCLUSÃO': p.conclusao,
    'EQUIPE': p.equipe,
    'APP': p.app,
    'ENTR PROJETO': p.entregaProjeto,
    'SOLIC VISTORIA': p.solicitacaoVistoria,
    'HOMOLOG': p.homolog,
    'INFORMAÇÃO': p.informacao,
  })));
  
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Projetos Solar");
  XLSX.writeFile(workbook, "Relatorio_Solar_Manager.xlsx");
};

export const exportToPDF = (projects: Project[]) => {
  const doc = new jsPDF('landscape');
  const totalKwp = projects.reduce((acc, p) => acc + parseNum(p.kwp), 0);
  const totalValor = projects.reduce((acc, p) => acc + parseNum(p.valor), 0);

  // Header
  doc.setFillColor(15, 23, 42); 
  doc.rect(0, 0, 297, 20, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text("SOLAR MANAGER PRO - RELATÓRIO", 14, 13);
  
  const tableData = projects.map(p => [
    p.cliente,
    p.vendedor,
    p.kwp,
    p.contrato,
    p.valor,
    p.local,
    p.equipe,
    p.status.replace('PROJETO ', '')
  ]);

  (doc as any).autoTable({
    startY: 25,
    head: [['Cliente', 'Vendedor', 'kWp', 'Contrato', 'Valor', 'Local', 'Equipe', 'Status']],
    body: tableData,
    theme: 'striped',
    styles: { fontSize: 7 },
    headStyles: { fillColor: [51, 65, 85] }
  });

  const finalY = (doc as any).lastAutoTable.finalY + 10;
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text(`Total de Projetos: ${projects.length}`, 14, finalY);
  doc.text(`Potência Total: ${totalKwp.toFixed(2)} kWp`, 14, finalY + 5);
  doc.text(`Valor Total: ${totalValor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`, 14, finalY + 10);

  doc.save(`Relatorio_Solar_${new Date().getTime()}.pdf`);
};

export const parseExcelFile = (file: File): Promise<Partial<Project>[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];
        
        const mappedData: Partial<Project>[] = jsonData.map(row => {
          const getVal = (possibleKeys: string[]) => {
            const foundKey = Object.keys(row).find(k => 
              possibleKeys.some(pk => k.trim().toUpperCase() === pk.toUpperCase())
            );
            return foundKey ? String(row[foundKey]).trim() : '';
          };

          return {
            cliente: getVal(['CLIENTE', 'NOME']),
            vendedor: getVal(['VENDEDOR', 'SALES']),
            kwp: getVal(['KWP', 'POTENCIA']),
            placas: getVal(['PLACAS', 'PAINEIS']),
            inversor: getVal(['INVERSOR']),
            formaPg: getVal(['FORMA DE PG', 'PAGAMENTO']),
            valor: getVal(['VALOR']),
            telefone: getVal(['TELEFONE', 'FONE']),
            local: getVal(['LOCAL', 'CIDADE']),
            contrato: getVal(['CONTRATO']),
            dataContrato: getVal(['DATA CONTRATO']),
            limiteObra: getVal(['LIM. DE OBRA', 'PRAZO']),
            informacao: getVal(['INFORMAÇÃO', 'OBS']),
            chegadaPlacas: getVal(['CHEG PLACAS']),
            dataObra: getVal(['DT DE OBRA']),
            conclusao: getVal(['CONCLUSÃO']),
            app: getVal(['APP']),
            equipe: getVal(['EQUIPE']),
            entregaProjeto: getVal(['ENTR PROJETO']),
            solicitacaoVistoria: getVal(['SOLIC VISTORIA']),
            homolog: getVal(['HOMOLOG']),
            status: getVal(['STATUS']) as ProjectStatus,
          };
        });
        resolve(mappedData);
      } catch (err) {
        reject(err);
      }
    };
    reader.readAsArrayBuffer(file);
  });
};
