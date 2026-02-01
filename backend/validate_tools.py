#!/usr/bin/env python3
"""
Tool Validation Script - Static Analysis
Checks all tools for common issues without running them
"""

import os
import re
from pathlib import Path

def check_file_exists(path):
    """Check if a file exists"""
    return Path(path).exists()

def find_pattern_in_file(filepath, pattern):
    """Find pattern in file and return matches"""
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
            return re.findall(pattern, content, re.MULTILINE)
    except (FileNotFoundError, UnicodeDecodeError, IOError) as e:
        return []

def main():
    print("="*70)
    print("MONEY SAARTHI - TOOL VALIDATION REPORT")
    print("="*70)
    
    backend_dir = Path(__file__).parent
    frontend_tools_dir = backend_dir.parent / "frontend" / "src" / "pages" / "tools"
    frontend_scanners_dir = backend_dir.parent / "frontend" / "src" / "pages" / "scanners"
    
    # 1. Check Frontend Tools
    print("\n1. FRONTEND TOOLS CHECK")
    print("-" * 70)
    
    if frontend_tools_dir.exists():
        tools = list(frontend_tools_dir.glob("*.js"))
        print(f"✅ Found {len(tools)} tool files")
        
        # Check for common API endpoint patterns
        api_endpoints = {}
        for tool in tools[:10]:  # Check first 10
            endpoints = find_pattern_in_file(tool, r'["\']/(api/[^"\']+)["\']')
            if endpoints:
                api_endpoints[tool.name] = endpoints[:3]  # First 3
        
        if api_endpoints:
            print(f"\n   Sample API Endpoints Used:")
            for tool, eps in list(api_endpoints.items())[:5]:
                print(f"   - {tool}: {eps[0] if eps else 'N/A'}")
    else:
        print(f"❌ Tools directory not found: {frontend_tools_dir}")
    
    # 2. Check Frontend Scanners  
    print("\n2. FRONTEND SCANNERS CHECK")
    print("-" * 70)
    
    if frontend_scanners_dir.exists():
        scanners = list(frontend_scanners_dir.glob("*.js"))
        print(f"✅ Found {len(scanners)} scanner files")
    else:
        print(f"❌ Scanners directory not found: {frontend_scanners_dir}")
    
    # 3. Check Backend Scanner Routes
    print("\n3. BACKEND SCANNER ROUTES CHECK")
    print("-" * 70)
    
    scanner_routes = backend_dir / "routes" / "scanner_routes.py"
    if scanner_routes.exists():
        print(f"✅ Scanner routes file exists")
        
        # Find all POST endpoints
        endpoints = find_pattern_in_file(
            scanner_routes, 
            r'@router\.post\(["\']([^"\']+)["\']'
        )
        print(f"   Found {len(endpoints)} POST endpoints:")
        for ep in endpoints:
            print(f"   - POST /v2/scanners{ep}")
    else:
        print(f"❌ Scanner routes not found")
    
    # 4. Check Scanner Service
    print("\n4. SCANNER SERVICE IMPLEMENTATION CHECK")
    print("-" * 70)
    
    scanner_service = backend_dir / "services" / "scanner_service.py"
    if scanner_service.exists():
        print(f"✅ Scanner service file exists")
        
        # Find all scanner methods
        methods = find_pattern_in_file(
            scanner_service,
            r'async def (scan_[a-z_]+)\('
        )
        print(f"   Found {len(methods)} scanner methods:")
        for method in methods:
            print(f"   - {method}()")
        
        # Check for confidence threshold issues
        confidence_checks = find_pattern_in_file(
            scanner_service,
            r'min_confidence.*?=.*?(\d+)'
        )
        if confidence_checks:
            print(f"\n   Confidence thresholds found: {set(confidence_checks)}")
    else:
        print(f"❌ Scanner service not found")
    
    # 5. Check for Common Issues
    print("\n5. POTENTIAL ISSUES ANALYSIS")
    print("-" * 70)
    
    issues_found = []
    
    # Check Money Flow implementation
    if scanner_service.exists():
        content = scanner_service.read_text()
        
        # Check if Money Flow has reasonable defaults
        if 'min_confidence = filters.get("min_confidence", 60)' in content:
            issues_found.append({
                'file': 'scanner_service.py',
                'issue': 'Money Flow default min_confidence=60 may be too high',
                'severity': 'MEDIUM',
                'suggestion': 'Consider lowering to 40 or make it configurable'
            })
        
        # Check if proper error handling exists
        if 'except Exception as e:' in content:
            if 'logger.debug' in content:
                issues_found.append({
                    'file': 'scanner_service.py',
                    'issue': 'Some errors logged as debug (may be missed)',
                    'severity': 'LOW',
                    'suggestion': 'Use logger.error for critical errors'
                })
    
    # Check routes for error handling
    if scanner_routes.exists():
        content = scanner_routes.read_text()
        
        # Check for generic error messages
        if 'detail=str(e)' in content:
            issues_found.append({
                'file': 'scanner_routes.py',
                'issue': 'Generic error messages in exception handling',
                'severity': 'LOW',
                'suggestion': 'Add more specific error messages for debugging'
            })
    
    if issues_found:
        for i, issue in enumerate(issues_found, 1):
            print(f"\n   Issue #{i} [{issue['severity']}]")
            print(f"   File: {issue['file']}")
            print(f"   Problem: {issue['issue']}")
            print(f"   Suggestion: {issue['suggestion']}")
    else:
        print("   ✅ No obvious issues detected")
    
    # 6. Check for Missing Tests
    print("\n6. TEST COVERAGE CHECK")
    print("-" * 70)
    
    tests_dir = backend_dir / "tests"
    if tests_dir.exists():
        test_files = list(tests_dir.glob("test_*.py"))
        print(f"   Found {len(test_files)} test files:")
        for test in test_files:
            print(f"   - {test.name}")
        
        # Check if scanner tests exist
        scanner_tests = [t for t in test_files if 'scanner' in t.name.lower()]
        if not scanner_tests:
            print(f"\n   ⚠️  WARNING: No scanner test files found")
            print(f"   Recommendation: Add test_scanner_service.py")
    else:
        print(f"   ❌ Tests directory not found")
    
    # 7. Summary & Recommendations
    print("\n" + "="*70)
    print("RECOMMENDATIONS")
    print("="*70)
    
    recommendations = [
        "1. Lower Money Flow min_confidence default from 60 to 40-50",
        "2. Add comprehensive scanner test suite (test_scanner_service.py)",
        "3. Verify all frontend API endpoints match backend routes",
        "4. Add health check endpoint for each scanner",
        "5. Improve error logging with more context",
        "6. Add API response schema validation",
        "7. Create integration tests for frontend-backend flow",
    ]
    
    for rec in recommendations:
        print(f"   {rec}")
    
    print("\n" + "="*70)
    print("VALIDATION COMPLETE")
    print("="*70)

if __name__ == "__main__":
    main()
