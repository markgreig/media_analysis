// Media Analysis Platform JavaScript

class MediaAnalysisPlatform {
    constructor() {
        this.rawData = [];
        this.processedData = [];
        this.columnMappings = {
            date: ['date', 'publication_date', 'published_date'],
            publication: ['publication', 'media_outlet', 'source', 'publisher'],
            journalist: ['journalist', 'author', 'reporter', 'writer'],
            headline: ['headline', 'title', 'subject'],
            content: ['content', 'body', 'text', 'article_text'],
            client_mentions: ['client', 'client_mentions', 'company', 'brand'],
            spokesperson_mentioned: ['spokesperson', 'spokesperson_mentioned', 'speaker'],
            article_type: ['type', 'article_type', 'category'],
            reach_estimate: ['reach', 'reach_estimate', 'circulation', 'audience'],
            sentiment_score: ['sentiment_score', 'polarity', 'sentiment_value'],
            keywords: ['keywords', 'tags', 'topics'],
            sentiment_label: ['sentiment', 'sentiment_label', 'tone']
        };
        this.charts = {};
        this.currentDateFilter = { start: null, end: null };
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        // Don't auto-load sample data, let user click the button
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = e.target.dataset.section;
                this.showSection(section);
            });
        });

        // File upload
        const fileInput = document.getElementById('csvFileInput');
        const uploadZone = document.getElementById('uploadZone');

        fileInput.addEventListener('change', (e) => {
            if (e.target.files[0]) {
                this.handleFileUpload(e.target.files[0]);
            }
        });

        // Drag and drop
        uploadZone.addEventListener('click', () => fileInput.click());
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.classList.add('dragover');
        });
        uploadZone.addEventListener('dragleave', () => {
            uploadZone.classList.remove('dragover');
        });
        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.classList.remove('dragover');
            if (e.dataTransfer.files[0]) {
                this.handleFileUpload(e.dataTransfer.files[0]);
            }
        });

        // Sample data
        document.getElementById('loadSampleData').addEventListener('click', () => {
            this.loadSampleData();
        });

        // Process data
        document.getElementById('processData').addEventListener('click', () => {
            this.processData();
        });

        // Date filtering
        document.getElementById('applyDateFilter').addEventListener('click', () => {
            this.applyDateFilter();
        });

        // Export functionality
        document.getElementById('exportCSV').addEventListener('click', () => {
            this.exportToCSV();
        });

        document.getElementById('printDashboard').addEventListener('click', () => {
            window.print();
        });

        document.getElementById('generateSummary').addEventListener('click', () => {
            this.generateSummaryReport();
        });
    }

    showSection(sectionName) {
        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');

        // Show section
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });
        const targetSection = document.getElementById(sectionName);
        if (targetSection) {
            targetSection.classList.add('active');
        }

        // Update charts for the section if we have data
        if (this.processedData.length > 0) {
            setTimeout(() => {
                this.updateSectionCharts(sectionName);
            }, 100);
        }
    }

    async loadSampleData() {
        this.showLoading();
        
        try {
            // Sample data from the provided JSON
            const sampleData = [
                {
                    id: 1,
                    date: "2024-11-23",
                    publication: "Telegraph",
                    journalist: "Journalist_26",
                    headline: "Sample headline about client mentions 1",
                    content: "Sample news content discussing various aspects of the client company. This is article content number 1 with varying sentiment.",
                    client_mentions: "RetailChain",
                    spokesperson_mentioned: "CTO Mike Brown",
                    article_type: "Interview",
                    reach_estimate: 891844,
                    sentiment_score: 0.149014,
                    keywords: "keyword1, keyword2, industry_term_0",
                    sentiment_label: "Positive"
                },
                {
                    id: 2,
                    date: "2024-02-27",
                    publication: "Independent",
                    journalist: "Journalist_3",
                    headline: "Sample headline about client mentions 2",
                    content: "Sample news content discussing various aspects of the client company. This is article content number 2 with varying sentiment.",
                    client_mentions: "MediaGroup",
                    spokesperson_mentioned: "PR Director Lisa White",
                    article_type: "News",
                    reach_estimate: 441463,
                    sentiment_score: -0.041479,
                    keywords: "keyword1, keyword2, industry_term_1",
                    sentiment_label: "Neutral"
                },
                {
                    id: 3,
                    date: "2024-01-13",
                    publication: "The Times",
                    journalist: "Journalist_8",
                    headline: "Sample headline about client mentions 3",
                    content: "Sample news content discussing various aspects of the client company. This is article content number 3 with varying sentiment.",
                    client_mentions: "MediaGroup",
                    spokesperson_mentioned: "CFO Sarah Johnson",
                    article_type: "Opinion",
                    reach_estimate: 863276,
                    sentiment_score: 0.194307,
                    keywords: "keyword1, keyword2, industry_term_2",
                    sentiment_label: "Positive"
                }
            ];

            // Add more sample data for better analysis
            const additionalSamples = this.generateAdditionalSampleData(sampleData);
            const allSampleData = [...sampleData, ...additionalSamples];

            this.rawData = allSampleData;
            this.showDataPreview(allSampleData);
            this.setupColumnMapping(Object.keys(allSampleData[0]));
            
            // Auto-process the sample data after a short delay
            await new Promise(resolve => setTimeout(resolve, 500));
            this.autoProcessSampleData();
            
        } catch (error) {
            console.error('Error loading sample data:', error);
            alert('Error loading sample data: ' + error.message);
        } finally {
            this.hideLoading();
        }
    }

    autoProcessSampleData() {
        // For sample data, we can auto-map columns since we know the structure
        const sampleMappings = {
            date: 'date',
            publication: 'publication',
            journalist: 'journalist',
            headline: 'headline',
            content: 'content',
            client_mentions: 'client_mentions',
            spokesperson_mentioned: 'spokesperson_mentioned',
            article_type: 'article_type',
            reach_estimate: 'reach_estimate',
            sentiment_score: 'sentiment_score',
            keywords: 'keywords',
            sentiment_label: 'sentiment_label'
        };

        this.processedData = this.rawData.map(row => {
            const processedRow = {};
            
            Object.keys(sampleMappings).forEach(platformField => {
                const csvColumn = sampleMappings[platformField];
                let value = row[csvColumn];
                
                // Process specific field types
                switch (platformField) {
                    case 'date':
                        const d = new Date(value);
                        processedRow[platformField] = isNaN(d.getTime()) ? null : d;
                        break;
                    case 'sentiment_score':
                        processedRow[platformField] = parseFloat(value) || 0;
                        break;
                    case 'reach_estimate':
                        processedRow[platformField] = parseInt(value) || 0;
                        break;
                    case 'keywords':
                        processedRow[platformField] = value ? value.split(',').map(k => k.trim()) : [];
                        break;
                    default:
                        processedRow[platformField] = value || '';
                }
            });
            
            return processedRow;
        });

        this.updateDashboard();
        this.showSection('dashboard');
    }

    generateAdditionalSampleData(baseData) {
        const publications = ["BBC", "Guardian", "Financial Times", "Daily Mail", "Sky News", "Reuters"];
        const journalists = ["John Smith", "Sarah Jones", "Mike Wilson", "Emma Davis", "Alex Brown", "Lisa Taylor"];
        const clients = ["TechCorp", "RetailChain", "MediaGroup", "FinanceInc"];
        const spokespersons = ["CEO John Doe", "CTO Mike Brown", "CFO Sarah Johnson", "PR Director Lisa White"];
        const articleTypes = ["News", "Interview", "Opinion", "Feature", "Press Release"];
        const sentimentLabels = ["Positive", "Negative", "Neutral"];

        const additionalData = [];
        for (let i = 4; i <= 20; i++) {
            const randomDate = new Date(2024, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
            const sentimentScore = (Math.random() - 0.5) * 2; // Range from -1 to 1
            let sentimentLabel = "Neutral";
            if (sentimentScore > 0.1) sentimentLabel = "Positive";
            else if (sentimentScore < -0.1) sentimentLabel = "Negative";

            additionalData.push({
                id: i,
                date: randomDate.toISOString().split('T')[0],
                publication: publications[Math.floor(Math.random() * publications.length)],
                journalist: journalists[Math.floor(Math.random() * journalists.length)],
                headline: `Sample headline about client mentions ${i}`,
                content: `Sample news content discussing various aspects of the client company. This is article content number ${i} with varying sentiment.`,
                client_mentions: clients[Math.floor(Math.random() * clients.length)],
                spokesperson_mentioned: spokespersons[Math.floor(Math.random() * spokespersons.length)],
                article_type: articleTypes[Math.floor(Math.random() * articleTypes.length)],
                reach_estimate: Math.floor(Math.random() * 1000000) + 100000,
                sentiment_score: sentimentScore,
                keywords: `keyword${i % 5}, keyword${(i + 1) % 5}, industry_term_${i % 10}`,
                sentiment_label: sentimentLabel
            });
        }
        return additionalData;
    }

    async handleFileUpload(file) {
        if (!file.name.toLowerCase().endsWith('.csv')) {
            alert('Please upload a CSV file.');
            return;
        }

        this.showLoading();
        
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results) => {
                try {
                    if (results.errors.length > 0) {
                        throw new Error(results.errors[0].message);
                    }
                    
                    this.rawData = results.data;
                    this.showDataPreview(results.data);
                    this.setupColumnMapping(Object.keys(results.data[0]));
                } catch (error) {
                    console.error('Error parsing CSV:', error);
                    alert('Error parsing CSV: ' + error.message);
                } finally {
                    this.hideLoading();
                }
            },
            error: (error) => {
                console.error('Error reading file:', error);
                alert('Error reading file: ' + error.message);
                this.hideLoading();
            }
        });
    }

    showDataPreview(data) {
        const previewContainer = document.getElementById('dataPreview');
        const tableHead = document.getElementById('previewTableHead');
        const tableBody = document.getElementById('previewTableBody');

        if (data.length === 0) return;

        // Show preview container
        previewContainer.classList.remove('hidden');

        // Create table headers
        const headers = Object.keys(data[0]);
        tableHead.innerHTML = '<tr>' + headers.map(h => `<th>${h}</th>`).join('') + '</tr>';

        // Show first 5 rows
        const previewRows = data.slice(0, 5);
        tableBody.innerHTML = previewRows.map(row => 
            '<tr>' + headers.map(h => `<td>${row[h] || ''}</td>`).join('') + '</tr>'
        ).join('');
    }

    setupColumnMapping(csvColumns) {
        const mappingGrid = document.getElementById('mappingGrid');
        const mappingContainer = document.getElementById('columnMapping');

        mappingContainer.classList.remove('hidden');
        mappingGrid.innerHTML = '';

        Object.keys(this.columnMappings).forEach(platformField => {
            const div = document.createElement('div');
            div.className = 'mapping-item';
            
            const label = document.createElement('label');
            label.textContent = platformField.replace('_', ' ').toUpperCase();
            
            const select = document.createElement('select');
            select.className = 'form-control';
            select.dataset.field = platformField;
            
            // Add default option
            select.innerHTML = '<option value="">Select column...</option>';
            
            // Add CSV columns as options
            csvColumns.forEach(col => {
                const option = document.createElement('option');
                option.value = col;
                option.textContent = col;
                
                // Auto-select if column name matches expected patterns
                if (this.columnMappings[platformField].some(pattern => 
                    col.toLowerCase().includes(pattern.toLowerCase()) || 
                    pattern.toLowerCase().includes(col.toLowerCase())
                )) {
                    option.selected = true;
                }
                
                select.appendChild(option);
            });
            
            div.appendChild(label);
            div.appendChild(select);
            mappingGrid.appendChild(div);
        });
    }

    processData() {
        const mappingSelects = document.querySelectorAll('#mappingGrid select');
        const mappings = {};
        
        mappingSelects.forEach(select => {
            if (select.value) {
                mappings[select.dataset.field] = select.value;
            }
        });

        if (Object.keys(mappings).length === 0) {
            alert('Please map at least one column before processing.');
            return;
        }

        this.showLoading();

        try {
            // Transform data based on mappings
            this.processedData = this.rawData.map(row => {
                const processedRow = {};
                
                Object.keys(mappings).forEach(platformField => {
                    const csvColumn = mappings[platformField];
                    let value = row[csvColumn];
                    
                    // Process specific field types
                    switch (platformField) {
                        case 'date':
                            const d = new Date(value);
                            processedRow[platformField] = isNaN(d.getTime()) ? null : d;
                            break;
                        case 'sentiment_score':
                            processedRow[platformField] = parseFloat(value) || 0;
                            break;
                        case 'reach_estimate':
                            processedRow[platformField] = parseInt(value) || 0;
                            break;
                        case 'keywords':
                            processedRow[platformField] = value ? value.split(',').map(k => k.trim()) : [];
                            break;
                        default:
                            processedRow[platformField] = value || '';
                    }
                });
                
                return processedRow;
            });

            this.updateDashboard();
            this.showSection('dashboard');
        } catch (error) {
            console.error('Error processing data:', error);
            alert('Error processing data: ' + error.message);
        } finally {
            this.hideLoading();
        }
    }

    updateDashboard() {
        this.updateMetrics();
        this.updateDashboardCharts();
        this.populateAllTables();
    }

    updateMetrics() {
        const data = this.getFilteredData();
        
        document.getElementById('totalArticles').textContent = data.length;
        
        const avgSentiment = data.reduce((sum, item) => sum + (item.sentiment_score || 0), 0) / data.length;
        document.getElementById('avgSentiment').textContent = avgSentiment.toFixed(3);
        
        const publicationCounts = this.groupBy(data, 'publication');
        const topPublication = Object.keys(publicationCounts).reduce((a, b) => 
            publicationCounts[a].length > publicationCounts[b].length ? a : b, ''
        );
        document.getElementById('topPublication').textContent = topPublication;
        
        const spokespersonCounts = this.groupBy(data, 'spokesperson_mentioned');
        const topSpokesperson = Object.keys(spokespersonCounts).reduce((a, b) => 
            spokespersonCounts[a].length > spokespersonCounts[b].length ? a : b, ''
        );
        document.getElementById('topSpokesperson').textContent = topSpokesperson;
    }

    updateDashboardCharts() {
        this.createSentimentOverTimeChart();
        this.createPublicationVolumeChart();
    }

    updateSectionCharts(section) {
        switch (section) {
            case 'dashboard':
                this.updateDashboardCharts();
                break;
            case 'sentiment':
                this.createSentimentDistributionChart();
                this.createSentimentByPublicationChart();
                this.populateSentimentTable();
                break;
            case 'publications':
                this.createPublicationChartsDetailed();
                this.populatePublicationTable();
                break;
            case 'spokespersons':
                this.createSpokespersonCharts();
                this.populateSpokespersonTable();
                break;
            case 'keywords':
                this.createKeywordCharts();
                this.populateKeywordTable();
                break;
            case 'journalists':
                this.createJournalistCharts();
                this.populateJournalistTable();
                break;
            case 'clients':
                this.createClientCharts();
                this.populateClientTable();
                break;
        }
    }

    createSentimentOverTimeChart() {
        const ctx = document.getElementById('sentimentOverTimeChart');
        if (!ctx) return;
        
        const data = this.getFilteredData();
        
        // Group by month
        const monthlyData = {};
        data.forEach(item => {
            if (item.date) {
                const month = item.date.toISOString().substr(0, 7);
                if (!monthlyData[month]) {
                    monthlyData[month] = [];
                }
                monthlyData[month].push(item.sentiment_score || 0);
            }
        });

        const sortedMonths = Object.keys(monthlyData).sort();
        const avgSentiments = sortedMonths.map(month => 
            monthlyData[month].reduce((sum, score) => sum + score, 0) / monthlyData[month].length
        );

        if (this.charts.sentimentOverTime) {
            this.charts.sentimentOverTime.destroy();
        }

        this.charts.sentimentOverTime = new Chart(ctx, {
            type: 'line',
            data: {
                labels: sortedMonths,
                datasets: [{
                    label: 'Average Sentiment',
                    data: avgSentiments,
                    borderColor: '#1FB8CD',
                    backgroundColor: 'rgba(31, 184, 205, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                },
                scales: {
                    y: {
                        title: {
                            display: true,
                            text: 'Sentiment Score'
                        }
                    }
                }
            }
        });
    }

    createPublicationVolumeChart() {
        const ctx = document.getElementById('publicationVolumeChart');
        if (!ctx) return;
        
        const data = this.getFilteredData();
        
        const publicationCounts = this.groupBy(data, 'publication');
        const publications = Object.keys(publicationCounts);
        const counts = publications.map(pub => publicationCounts[pub].length);

        if (this.charts.publicationVolume) {
            this.charts.publicationVolume.destroy();
        }

        this.charts.publicationVolume = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: publications,
                datasets: [{
                    label: 'Article Count',
                    data: counts,
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F', '#DB4545', '#D2BA4C', '#964325', '#944454', '#13343B']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    createSentimentDistributionChart() {
        const ctx = document.getElementById('sentimentDistChart');
        if (!ctx) return;
        
        const data = this.getFilteredData();
        
        const sentimentCounts = this.groupBy(data, 'sentiment_label');
        const labels = Object.keys(sentimentCounts);
        const counts = labels.map(label => sentimentCounts[label].length);

        if (this.charts.sentimentDist) {
            this.charts.sentimentDist.destroy();
        }

        this.charts.sentimentDist = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: labels,
                datasets: [{
                    data: counts,
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    createSentimentByPublicationChart() {
        const ctx = document.getElementById('sentimentByPubChart');
        if (!ctx) return;
        
        const data = this.getFilteredData();
        
        const publicationSentiment = {};
        data.forEach(item => {
            if (!publicationSentiment[item.publication]) {
                publicationSentiment[item.publication] = [];
            }
            publicationSentiment[item.publication].push(item.sentiment_score || 0);
        });

        const publications = Object.keys(publicationSentiment);
        const avgSentiments = publications.map(pub => 
            publicationSentiment[pub].reduce((sum, score) => sum + score, 0) / publicationSentiment[pub].length
        );

        if (this.charts.sentimentByPub) {
            this.charts.sentimentByPub.destroy();
        }

        this.charts.sentimentByPub = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: publications,
                datasets: [{
                    label: 'Average Sentiment',
                    data: avgSentiments,
                    backgroundColor: avgSentiments.map(score => 
                        score > 0.1 ? '#1FB8CD' : score < -0.1 ? '#B4413C' : '#FFC185'
                    )
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Average Sentiment Score'
                        }
                    }
                }
            }
        });
    }

    createPublicationChartsDetailed() {
        // Publication volume chart
        const ctx1 = document.getElementById('pubVolumeChart');
        if (!ctx1) return;
        
        const data = this.getFilteredData();
        
        const publicationCounts = this.groupBy(data, 'publication');
        const publications = Object.keys(publicationCounts);
        const counts = publications.map(pub => publicationCounts[pub].length);

        if (this.charts.pubVolume) {
            this.charts.pubVolume.destroy();
        }

        this.charts.pubVolume = new Chart(ctx1, {
            type: 'bar',
            data: {
                labels: publications,
                datasets: [{
                    label: 'Article Count',
                    data: counts,
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F', '#DB4545']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });

        // Publication reach chart
        const ctx2 = document.getElementById('pubReachChart');
        if (!ctx2) return;
        
        const reachData = publications.map(pub => 
            publicationCounts[pub].reduce((sum, article) => sum + (article.reach_estimate || 0), 0)
        );

        if (this.charts.pubReach) {
            this.charts.pubReach.destroy();
        }

        this.charts.pubReach = new Chart(ctx2, {
            type: 'doughnut',
            data: {
                labels: publications,
                datasets: [{
                    data: reachData,
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F', '#DB4545']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    createSpokespersonCharts() {
        const data = this.getFilteredData();
        
        // Spokesperson mentions chart
        const ctx1 = document.getElementById('spokespersonChart');
        if (!ctx1) return;
        
        const spokespersonCounts = this.groupBy(data, 'spokesperson_mentioned');
        const spokespersons = Object.keys(spokespersonCounts);
        const counts = spokespersons.map(sp => spokespersonCounts[sp].length);

        if (this.charts.spokesperson) {
            this.charts.spokesperson.destroy();
        }

        this.charts.spokesperson = new Chart(ctx1, {
            type: 'bar',
            data: {
                labels: spokespersons,
                datasets: [{
                    label: 'Mentions',
                    data: counts,
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });

        // Spokesperson sentiment chart
        const ctx2 = document.getElementById('spokespersonSentimentChart');
        if (!ctx2) return;
        
        const spokespersonSentiment = spokespersons.map(sp => {
            const articles = spokespersonCounts[sp];
            return articles.reduce((sum, article) => sum + (article.sentiment_score || 0), 0) / articles.length;
        });

        if (this.charts.spokespersonSentiment) {
            this.charts.spokespersonSentiment.destroy();
        }

        this.charts.spokespersonSentiment = new Chart(ctx2, {
            type: 'radar',
            data: {
                labels: spokespersons,
                datasets: [{
                    label: 'Average Sentiment',
                    data: spokespersonSentiment,
                    borderColor: '#1FB8CD',
                    backgroundColor: 'rgba(31, 184, 205, 0.2)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    createKeywordCharts() {
        const data = this.getFilteredData();
        
        // Extract and count keywords
        const keywordCounts = {};
        data.forEach(item => {
            if (item.keywords && Array.isArray(item.keywords)) {
                item.keywords.forEach(keyword => {
                    if (!keywordCounts[keyword]) {
                        keywordCounts[keyword] = { count: 0, sentiments: [] };
                    }
                    keywordCounts[keyword].count++;
                    keywordCounts[keyword].sentiments.push(item.sentiment_score || 0);
                });
            }
        });

        const topKeywords = Object.keys(keywordCounts)
            .sort((a, b) => keywordCounts[b].count - keywordCounts[a].count)
            .slice(0, 10);

        // Top keywords chart
        const ctx1 = document.getElementById('keywordChart');
        if (!ctx1) return;
        
        const counts = topKeywords.map(kw => keywordCounts[kw].count);

        if (this.charts.keyword) {
            this.charts.keyword.destroy();
        }

        this.charts.keyword = new Chart(ctx1, {
            type: 'bar',
            data: {
                labels: topKeywords,
                datasets: [{
                    label: 'Frequency',
                    data: counts,
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F', '#DB4545', '#D2BA4C', '#964325', '#944454', '#13343B']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });

        // Keyword sentiment chart
        const ctx2 = document.getElementById('keywordSentimentChart');
        if (!ctx2) return;
        
        const avgSentiments = topKeywords.map(kw => {
            const sentiments = keywordCounts[kw].sentiments;
            return sentiments.reduce((sum, s) => sum + s, 0) / sentiments.length;
        });

        if (this.charts.keywordSentiment) {
            this.charts.keywordSentiment.destroy();
        }

        this.charts.keywordSentiment = new Chart(ctx2, {
            type: 'scatter',
            data: {
                datasets: [{
                    label: 'Keywords',
                    data: topKeywords.map((kw, i) => ({
                        x: keywordCounts[kw].count,
                        y: avgSentiments[i]
                    })),
                    backgroundColor: '#1FB8CD'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Frequency'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Average Sentiment'
                        }
                    }
                }
            }
        });
    }

    createJournalistCharts() {
        const data = this.getFilteredData();
        
        // Journalist activity chart
        const ctx1 = document.getElementById('journalistChart');
        if (!ctx1) return;
        
        const journalistCounts = this.groupBy(data, 'journalist');
        const journalists = Object.keys(journalistCounts).slice(0, 10);
        const counts = journalists.map(j => journalistCounts[j].length);

        if (this.charts.journalist) {
            this.charts.journalist.destroy();
        }

        this.charts.journalist = new Chart(ctx1, {
            type: 'bar',
            data: {
                labels: journalists,
                datasets: [{
                    label: 'Articles Written',
                    data: counts,
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F', '#DB4545', '#D2BA4C', '#964325', '#944454', '#13343B']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });

        // Journalist sentiment patterns
        const ctx2 = document.getElementById('journalistSentimentChart');
        if (!ctx2) return;
        
        const journalistSentiments = journalists.map(j => {
            const articles = journalistCounts[j];
            return articles.reduce((sum, article) => sum + (article.sentiment_score || 0), 0) / articles.length;
        });

        if (this.charts.journalistSentiment) {
            this.charts.journalistSentiment.destroy();
        }

        this.charts.journalistSentiment = new Chart(ctx2, {
            type: 'polarArea',
            data: {
                labels: journalists,
                datasets: [{
                    data: journalistSentiments.map(Math.abs),
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F', '#DB4545', '#D2BA4C', '#964325', '#944454', '#13343B']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    createClientCharts() {
        const data = this.getFilteredData();
        
        // Client coverage volume
        const ctx1 = document.getElementById('clientVolumeChart');
        if (!ctx1) return;
        
        const clientCounts = this.groupBy(data, 'client_mentions');
        const clients = Object.keys(clientCounts);
        const counts = clients.map(c => clientCounts[c].length);

        if (this.charts.clientVolume) {
            this.charts.clientVolume.destroy();
        }

        this.charts.clientVolume = new Chart(ctx1, {
            type: 'doughnut',
            data: {
                labels: clients,
                datasets: [{
                    data: counts,
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });

        // Client sentiment comparison
        const ctx2 = document.getElementById('clientSentimentChart');
        if (!ctx2) return;
        
        const clientSentiments = clients.map(c => {
            const articles = clientCounts[c];
            return articles.reduce((sum, article) => sum + (article.sentiment_score || 0), 0) / articles.length;
        });

        if (this.charts.clientSentiment) {
            this.charts.clientSentiment.destroy();
        }

        this.charts.clientSentiment = new Chart(ctx2, {
            type: 'bar',
            data: {
                labels: clients,
                datasets: [{
                    label: 'Average Sentiment',
                    data: clientSentiments,
                    backgroundColor: clientSentiments.map(score => 
                        score > 0.1 ? '#1FB8CD' : score < -0.1 ? '#B4413C' : '#FFC185'
                    )
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    populateAllTables() {
        this.populateSentimentTable();
        this.populatePublicationTable();
        this.populateSpokespersonTable();
        this.populateKeywordTable();
        this.populateJournalistTable();
        this.populateClientTable();
    }

    populateSentimentTable() {
        const tbody = document.getElementById('sentimentTableBody');
        if (!tbody) return;
        
        const data = this.getFilteredData().slice(0, 20); // Show first 20 rows

        tbody.innerHTML = data.map(item => `
            <tr>
                <td>${item.date ? item.date.toLocaleDateString() : 'N/A'}</td>
                <td>${item.publication || 'N/A'}</td>
                <td>${item.headline || 'N/A'}</td>
                <td><span class="status-badge status-badge--${this.getSentimentClass(item.sentiment_label)}">${item.sentiment_label || 'N/A'}</span></td>
                <td>${item.sentiment_score ? item.sentiment_score.toFixed(3) : 'N/A'}</td>
            </tr>
        `).join('');
    }

    populatePublicationTable() {
        const tbody = document.getElementById('publicationTableBody');
        if (!tbody) return;
        
        const data = this.getFilteredData();
        const publicationStats = this.calculatePublicationStats(data);

        tbody.innerHTML = publicationStats.map(stat => `
            <tr>
                <td>${stat.publication}</td>
                <td>${stat.articles}</td>
                <td>${stat.totalReach.toLocaleString()}</td>
                <td>${stat.avgSentiment.toFixed(3)}</td>
                <td>${stat.topJournalist}</td>
            </tr>
        `).join('');
    }

    populateSpokespersonTable() {
        const tbody = document.getElementById('spokespersonTableBody');
        if (!tbody) return;
        
        const data = this.getFilteredData();
        const spokespersonStats = this.calculateSpokespersonStats(data);

        tbody.innerHTML = spokespersonStats.map(stat => `
            <tr>
                <td>${stat.spokesperson}</td>
                <td>${stat.mentions}</td>
                <td>${stat.avgSentiment.toFixed(3)}</td>
                <td>${stat.totalReach.toLocaleString()}</td>
                <td>${stat.publications}</td>
            </tr>
        `).join('');
    }

    populateKeywordTable() {
        const tbody = document.getElementById('keywordTableBody');
        if (!tbody) return;
        
        const data = this.getFilteredData();
        const keywordStats = this.calculateKeywordStats(data);

        tbody.innerHTML = keywordStats.slice(0, 15).map(stat => `
            <tr>
                <td>${stat.keyword}</td>
                <td>${stat.frequency}</td>
                <td>${stat.avgSentiment.toFixed(3)}</td>
                <td>${stat.articles}</td>
            </tr>
        `).join('');
    }

    populateJournalistTable() {
        const tbody = document.getElementById('journalistTableBody');
        if (!tbody) return;
        
        const data = this.getFilteredData();
        const journalistStats = this.calculateJournalistStats(data);

        tbody.innerHTML = journalistStats.slice(0, 15).map(stat => `
            <tr>
                <td>${stat.journalist}</td>
                <td>${stat.articles}</td>
                <td>${stat.avgSentiment.toFixed(3)}</td>
                <td>${stat.publications}</td>
                <td>${stat.totalReach.toLocaleString()}</td>
            </tr>
        `).join('');
    }

    populateClientTable() {
        const tbody = document.getElementById('clientTableBody');
        if (!tbody) return;
        
        const data = this.getFilteredData();
        const clientStats = this.calculateClientStats(data);

        tbody.innerHTML = clientStats.map(stat => `
            <tr>
                <td>${stat.client}</td>
                <td>${stat.articles}</td>
                <td>${stat.avgSentiment.toFixed(3)}</td>
                <td>${stat.totalReach.toLocaleString()}</td>
                <td>${stat.topPublication}</td>
            </tr>
        `).join('');
    }

    calculatePublicationStats(data) {
        const publicationGroups = this.groupBy(data, 'publication');
        return Object.keys(publicationGroups).map(pub => {
            const articles = publicationGroups[pub];
            const journalistCounts = this.groupBy(articles, 'journalist');
            const topJournalist = Object.keys(journalistCounts).reduce((a, b) => 
                journalistCounts[a].length > journalistCounts[b].length ? a : b, ''
            );

            return {
                publication: pub,
                articles: articles.length,
                totalReach: articles.reduce((sum, a) => sum + (a.reach_estimate || 0), 0),
                avgSentiment: articles.reduce((sum, a) => sum + (a.sentiment_score || 0), 0) / articles.length,
                topJournalist: topJournalist
            };
        }).sort((a, b) => b.articles - a.articles);
    }

    calculateSpokespersonStats(data) {
        const spokespersonGroups = this.groupBy(data, 'spokesperson_mentioned');
        return Object.keys(spokespersonGroups).map(sp => {
            const articles = spokespersonGroups[sp];
            const publications = new Set(articles.map(a => a.publication)).size;

            return {
                spokesperson: sp,
                mentions: articles.length,
                avgSentiment: articles.reduce((sum, a) => sum + (a.sentiment_score || 0), 0) / articles.length,
                totalReach: articles.reduce((sum, a) => sum + (a.reach_estimate || 0), 0),
                publications: publications
            };
        }).sort((a, b) => b.mentions - a.mentions);
    }

    calculateKeywordStats(data) {
        const keywordStats = {};
        data.forEach(item => {
            if (item.keywords && Array.isArray(item.keywords)) {
                item.keywords.forEach(keyword => {
                    if (!keywordStats[keyword]) {
                        keywordStats[keyword] = {
                            keyword: keyword,
                            frequency: 0,
                            sentiments: [],
                            articles: new Set()
                        };
                    }
                    keywordStats[keyword].frequency++;
                    keywordStats[keyword].sentiments.push(item.sentiment_score || 0);
                    keywordStats[keyword].articles.add(item.id);
                });
            }
        });

        return Object.values(keywordStats).map(stat => ({
            keyword: stat.keyword,
            frequency: stat.frequency,
            avgSentiment: stat.sentiments.reduce((sum, s) => sum + s, 0) / stat.sentiments.length,
            articles: stat.articles.size
        })).sort((a, b) => b.frequency - a.frequency);
    }

    calculateJournalistStats(data) {
        const journalistGroups = this.groupBy(data, 'journalist');
        return Object.keys(journalistGroups).map(journalist => {
            const articles = journalistGroups[journalist];
            const publications = new Set(articles.map(a => a.publication)).size;

            return {
                journalist: journalist,
                articles: articles.length,
                avgSentiment: articles.reduce((sum, a) => sum + (a.sentiment_score || 0), 0) / articles.length,
                publications: publications,
                totalReach: articles.reduce((sum, a) => sum + (a.reach_estimate || 0), 0)
            };
        }).sort((a, b) => b.articles - a.articles);
    }

    calculateClientStats(data) {
        const clientGroups = this.groupBy(data, 'client_mentions');
        return Object.keys(clientGroups).map(client => {
            const articles = clientGroups[client];
            const publicationCounts = this.groupBy(articles, 'publication');
            const topPublication = Object.keys(publicationCounts).reduce((a, b) => 
                publicationCounts[a].length > publicationCounts[b].length ? a : b, ''
            );

            return {
                client: client,
                articles: articles.length,
                avgSentiment: articles.reduce((sum, a) => sum + (a.sentiment_score || 0), 0) / articles.length,
                totalReach: articles.reduce((sum, a) => sum + (a.reach_estimate || 0), 0),
                topPublication: topPublication
            };
        }).sort((a, b) => b.articles - a.articles);
    }

    applyDateFilter() {
        const startDate = document.getElementById('startDate').value;
        const endDate = document.getElementById('endDate').value;
        
        this.currentDateFilter = {
            start: startDate ? new Date(startDate) : null,
            end: endDate ? new Date(endDate) : null
        };
        
        this.updateDashboard();
        const currentSection = document.querySelector('.content-section.active').id;
        this.updateSectionCharts(currentSection);
    }

    getFilteredData() {
        let data = this.processedData;
        
        if (this.currentDateFilter.start || this.currentDateFilter.end) {
            data = data.filter(item => {
                // If a date filter is active, exclude items without a valid date.
                if (!item.date) return false;
                
                const itemDate = item.date;
                if (this.currentDateFilter.start && itemDate < this.currentDateFilter.start) return false;
                if (this.currentDateFilter.end && itemDate > this.currentDateFilter.end) return false;
                return true;
            });
        }
        
        return data;
    }

    exportToCSV() {
        const data = this.getFilteredData();
        if (data.length === 0) {
            alert('No data to export.');
            return;
        }

        const headers = Object.keys(data[0]);
        const csvContent = [
            headers.join(','),
            ...data.map(row => 
                headers.map(header => {
                    let value = row[header];
                    if (Array.isArray(value)) value = value.join('; ');
                    if (value instanceof Date) value = value.toISOString().split('T')[0];
                    return `"${value || ''}"`;
                }).join(',')
            )
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `media-analysis-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }

    generateSummaryReport() {
        const data = this.getFilteredData();
        const summaryContent = document.getElementById('summaryContent');
        
        const summary = this.generateAnalysisSummary(data);
        summaryContent.innerHTML = summary;
        
        document.getElementById('summaryReport').scrollIntoView({ behavior: 'smooth' });
    }

    generateAnalysisSummary(data) {
        const totalArticles = data.length;
        const avgSentiment = data.reduce((sum, item) => sum + (item.sentiment_score || 0), 0) / totalArticles;
        
        const publicationCounts = this.groupBy(data, 'publication');
        const topPublication = Object.keys(publicationCounts).reduce((a, b) => 
            publicationCounts[a].length > publicationCounts[b].length ? a : b, ''
        );
        
        const sentimentCounts = this.groupBy(data, 'sentiment_label');
        const positiveCount = sentimentCounts['Positive']?.length || 0;
        const negativeCount = sentimentCounts['Negative']?.length || 0;
        const neutralCount = sentimentCounts['Neutral']?.length || 0;
        
        const totalReach = data.reduce((sum, item) => sum + (item.reach_estimate || 0), 0);
        
        return `
            <div class="summary-stats">
                <h4>Executive Summary</h4>
                <p>Analysis of <strong>${totalArticles}</strong> media articles reveals the following key insights:</p>
                
                <h5>Sentiment Overview</h5>
                <ul>
                    <li>Overall sentiment score: <strong>${avgSentiment.toFixed(3)}</strong></li>
                    <li>Positive articles: <strong>${positiveCount}</strong> (${((positiveCount/totalArticles)*100).toFixed(1)}%)</li>
                    <li>Negative articles: <strong>${negativeCount}</strong> (${((negativeCount/totalArticles)*100).toFixed(1)}%)</li>
                    <li>Neutral articles: <strong>${neutralCount}</strong> (${((neutralCount/totalArticles)*100).toFixed(1)}%)</li>
                </ul>
                
                <h5>Coverage Statistics</h5>
                <ul>
                    <li>Top publication: <strong>${topPublication}</strong> (${publicationCounts[topPublication]?.length || 0} articles)</li>
                    <li>Total estimated reach: <strong>${totalReach.toLocaleString()}</strong></li>
                    <li>Average reach per article: <strong>${Math.round(totalReach/totalArticles).toLocaleString()}</strong></li>
                </ul>
                
                <h5>Key Findings</h5>
                <ul>
                    <li>The media coverage shows a ${avgSentiment > 0.1 ? 'positive' : avgSentiment < -0.1 ? 'negative' : 'neutral'} overall sentiment trend</li>
                    <li>${Object.keys(publicationCounts).length} different publications covered the topics</li>
                    <li>${Object.keys(this.groupBy(data, 'journalist')).length} journalists contributed to the coverage</li>
                </ul>
            </div>
        `;
    }

    // Utility functions
    groupBy(array, key) {
        return array.reduce((groups, item) => {
            const group = item[key] || 'Unknown';
            if (!groups[group]) {
                groups[group] = [];
            }
            groups[group].push(item);
            return groups;
        }, {});
    }

    getSentimentClass(sentiment) {
        switch (sentiment?.toLowerCase()) {
            case 'positive': return 'positive';
            case 'negative': return 'negative';
            default: return 'neutral';
        }
    }

    showLoading() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.remove('hidden');
        }
    }

    hideLoading() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.classList.add('hidden');
        }
    }
}

// Initialize the application when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new MediaAnalysisPlatform();
});