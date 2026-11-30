import { deflateRawSync } from 'node:zlib';

const xmlHead = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const excel = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const rels = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const packages = 'http://schemas.openxmlformats.org/package/2006/relationships';
const escapeXml = value => String(value ?? '').replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[x]));
const crcTable = Uint32Array.from({length:256},(_,value)=>{
  for(let bit=0;bit<8;bit++) value=(value>>>1)^((value&1)?0xEDB88320:0);
  return value;
});
function crc32(data) {
  let crc=0xFFFFFFFF;
  for(const byte of data) crc=(crc>>>8)^crcTable[(crc^byte)&255];
  return (crc^0xFFFFFFFF)>>>0;
}
function zipParts(files) {
  const local=[], index=[];
  let offset=0, directorySize=0;
  for(const [name,xml] of Object.entries(files)){
    const nameBytes=Buffer.from(name), content=Buffer.from(xmlHead+xml), compressed=deflateRawSync(content), crc=crc32(content);
    const entry=Buffer.alloc(30);
    entry.writeUInt32LE(0x04034B50,0);entry.writeUInt16LE(20,4);entry.writeUInt16LE(8,8);entry.writeUInt16LE(33,12);
    entry.writeUInt32LE(crc,14);entry.writeUInt32LE(compressed.length,18);entry.writeUInt32LE(content.length,22);entry.writeUInt16LE(nameBytes.length,26);
    local.push(entry,nameBytes,compressed);
    const central=Buffer.alloc(46);
    central.writeUInt32LE(0x02014B50,0);central.writeUInt16LE(20,4);central.writeUInt16LE(20,6);central.writeUInt16LE(8,10);central.writeUInt16LE(33,14);
    central.writeUInt32LE(crc,16);central.writeUInt32LE(compressed.length,20);central.writeUInt32LE(content.length,24);central.writeUInt16LE(nameBytes.length,28);central.writeUInt32LE(offset,42);
    index.push(central,nameBytes);
    offset+=entry.length+nameBytes.length+compressed.length;
    directorySize+=central.length+nameBytes.length;
  }
  const end=Buffer.alloc(22);
  end.writeUInt32LE(0x06054B50,0);end.writeUInt16LE(index.length/2,8);end.writeUInt16LE(index.length/2,10);end.writeUInt32LE(directorySize,12);end.writeUInt32LE(offset,16);
  return Buffer.concat([...local,...index,end]);
}

export function userWorkbook(columns, users) {
  const names=Object.keys(columns);
  const cells = values => values.map(x=>`<c t="inlineStr"><is><t xml:space="preserve">${escapeXml(x)}</t></is></c>`).join('');
  const data=[Object.values(columns),...users.map(user=>names.map(name=>user[name]))];
  return zipParts({
    '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    '_rels/.rels':`<Relationships xmlns="${packages}"><Relationship Id="rId1" Type="${rels}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml':`<workbook xmlns="${excel}" xmlns:r="${rels}"><sheets><sheet name="NutriPilot" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels':`<Relationships xmlns="${packages}"><Relationship Id="rId1" Type="${rels}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`,
    'xl/worksheets/sheet1.xml':`<worksheet xmlns="${excel}"><sheetData>${data.map(row=>'<row>'+cells(row)+'</row>').join('')}</sheetData></worksheet>`,
  });
}
