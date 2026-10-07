const store = require('../models/store');

/**
 * Builds and persists the structured KnowledgeMap from document analysis
 */
const buildKnowledgeMap = (analysis) => {
  const { documentId, units = [], definitions = [], formulas = [], examples = [], conceptGraph = {} } = analysis;

  const knowledgeUnits = units.map(unit => {
    return {
      unitNumber: unit.unitNumber || 1,
      title: unit.title,
      description: unit.description || '',
      topics: (unit.topics || []).map(topic => {
        // Collect relevant definitions for this topic
        const topicDefs = definitions.filter(d => 
          (topic.sourcePages || []).includes(d.pageNumber) ||
          topic.title.toLowerCase().includes(d.term.toLowerCase())
        );

        // Collect relevant formulas for this topic
        const topicFormulas = formulas.filter(f => 
          (topic.sourcePages || []).includes(f.pageNumber) ||
          topic.title.toLowerCase().includes(f.name.toLowerCase())
        );

        // Collect relevant examples for this topic
        const topicExamples = examples.filter(e => 
          (topic.sourcePages || []).includes(e.pageNumber)
        );

        return {
          topicId: topic.topicId,
          title: topic.title,
          teachingStrategy: topic.teachingStrategy || 'theory',
          estimatedMinutes: topic.estimatedMinutes || 6,
          sourcePages: topic.sourcePages || [1],
          prerequisites: topic.prerequisites || [],
          relatedConcepts: (topic.subtopics || []).flatMap(s => s.keyConcepts || []),
          examImportance: topic.examImportance || 'medium',
          examNotes: topic.examNotes || '',
          confusingConcepts: topic.confusingConcepts || [],
          subtopics: (topic.subtopics || []).map(sub => ({
            subtopicId: sub.subtopicId,
            title: sub.title,
            sourcePages: sub.sourcePages || topic.sourcePages || [1],
            concepts: sub.keyConcepts || [],
            definitions: topicDefs.map(d => `${d.term}: ${d.definition}`),
            formulae: topicFormulas.map(f => f.latex),
            examples: topicExamples.map(e => e.title),
            diagrams: ['FLOWCHART_CONCEPT_FLOW']
          }))
        };
      })
    };
  });

  const knowledgeMapRecord = {
    documentId,
    title: analysis.title || 'Knowledge Map',
    subject: analysis.subject || 'General Study',
    units: knowledgeUnits,
    allDefinitions: definitions,
    allFormulas: formulas,
    allExamples: examples,
    conceptGraph,
    createdAt: new Date().toISOString()
  };

  store.saveKnowledgeMapRecord(knowledgeMapRecord);
  console.log(`[KnowledgeService] Compiled persistent knowledge map for document "${documentId}" (${knowledgeUnits.length} units).`);
  return knowledgeMapRecord;
};

/**
 * Retrieve Knowledge Map for a document
 */
const getKnowledgeMap = (documentId) => {
  return store.getKnowledgeMapByDocumentId(documentId);
};

/**
 * Extract Exam Mode data highlights
 */
const getExamInsights = (documentId) => {
  const kmap = getKnowledgeMap(documentId);
  if (!kmap) return null;

  const highImportanceTopics = [];
  const definitionsList = kmap.allDefinitions || [];
  const formulasList = kmap.allFormulas || [];

  (kmap.units || []).forEach(u => {
    (u.topics || []).forEach(t => {
      if (t.examImportance === 'high') {
        highImportanceTopics.push({
          topicId: t.topicId,
          title: t.title,
          sourcePages: t.sourcePages,
          examNotes: t.examNotes,
          confusingConcepts: t.confusingConcepts
        });
      }
    });
  });

  return {
    documentId,
    subject: kmap.subject,
    highImportanceTopics,
    coreDefinitions: definitionsList.slice(0, 10),
    vitalFormulas: formulasList.slice(0, 10)
  };
};

/**
 * Helper to fetch complete contextual metadata for a specific topic
 */
const getTopicContext = (documentId, topicId) => {
  const kmap = getKnowledgeMap(documentId);
  if (!kmap) return null;

  for (const unit of kmap.units || []) {
    for (const topic of unit.topics || []) {
      if (topic.topicId === topicId) {
        return {
          unit,
          topic,
          definitions: (kmap.allDefinitions || []).filter(d => (topic.sourcePages || []).includes(d.pageNumber)),
          formulas: (kmap.allFormulas || []).filter(f => (topic.sourcePages || []).includes(f.pageNumber)),
          examples: (kmap.allExamples || []).filter(e => (topic.sourcePages || []).includes(e.pageNumber))
        };
      }
    }
  }
  return null;
};

module.exports = {
  buildKnowledgeMap,
  getKnowledgeMap,
  getExamInsights,
  getTopicContext
};
